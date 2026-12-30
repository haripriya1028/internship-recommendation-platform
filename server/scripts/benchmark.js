// server/scripts/benchmark.js
//
// Measures the recommendation endpoint of the local server.
// Run from the server folder, with the server already running:
//
//   Latency (cache miss vs cache hit):
//     EMAIL=you@example.com PASSWORD=yourpassword node scripts/benchmark.js
//
//   Fallback reliability (start the server with an INVALID GEMINI_API_KEY first):
//     MODE=fallback EMAIL=you@example.com PASSWORD=yourpassword node scripts/benchmark.js
//
// Optional settings: API (default http://localhost:5000/api), MISS_RUNS (3),
// HIT_RUNS (20), FALLBACK_RUNS (20).
//
// Use a STUDENT account that already has a profile. The script only touches
// that one user's recommendation document (it marks it stale to force a
// cache miss). Every cache miss makes a real Gemini call (or two, if the first
// stalls), and the Gemini free tier allows only about 20 requests per day for
// this model, so keep MISS_RUNS small (3 is enough). Fallback mode is cheap
// when the quota is already used up.

const path = require("path");
const fs = require("fs");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const Recommendation = require("../models/Recommendation");

const API = process.env.API || "http://localhost:5000/api";
const { EMAIL, PASSWORD } = process.env;
const MODE = process.env.MODE || "latency";
const MISS_RUNS = Number(process.env.MISS_RUNS || 3);
const HIT_RUNS = Number(process.env.HIT_RUNS || 20);
const FALLBACK_RUNS = Number(process.env.FALLBACK_RUNS || 20);

const round = (x) => Math.round(x * 10) / 10;

const stats = (xs) => {
  if (xs.length === 0) return { n: 0 };
  const sorted = [...xs].sort((a, b) => a - b);
  const pick = (p) =>
    sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)];
  const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
  return {
    n: xs.length,
    mean_ms: round(mean),
    median_ms: round(pick(0.5)),
    p95_ms: round(pick(0.95)),
    min_ms: round(sorted[0]),
    max_ms: round(sorted[sorted.length - 1]),
  };
};

async function timedGet(url, token) {
  const start = performance.now();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => null);
  return { ms: performance.now() - start, status: res.status, body };
}

async function main() {
  if (!EMAIL || !PASSWORD) {
    throw new Error("Set EMAIL and PASSWORD (a student account with a profile).");
  }
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing from server/.env");
  }

  const loginRes = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  });
  if (!loginRes.ok) throw new Error(`Login failed (HTTP ${loginRes.status})`);
  const { token, _id: userId, role } = await loginRes.json();
  if (role === "admin") throw new Error("Use a student account, not an admin.");

  await mongoose.connect(process.env.MONGO_URI);

  console.log(
    MODE === "fallback"
      ? `Fallback test: ${FALLBACK_RUNS} requests (each tries Gemini once).`
      : `Latency test: about ${MISS_RUNS} to ${MISS_RUNS * 2 + 1} Gemini requests will be used.`
  );

  const url = `${API}/recommendations/${userId}`;
  const markStale = () =>
    Recommendation.updateOne({ user: userId }, { stale: true });
  const getDoc = () => Recommendation.findOne({ user: userId }).lean();

  let results;

  if (MODE === "fallback") {
    let served = 0;
    let nonEmpty = 0;
    let usedFallback = 0;
    let geminiServed = 0;
    const times = [];
    for (let i = 0; i < FALLBACK_RUNS; i++) {
      await markStale();
      const r = await timedGet(url, token);
      const doc = await getDoc();
      times.push(r.ms);
      if (r.status === 200) served++;
      if (r.status === 200 && Array.isArray(r.body) && r.body.length > 0) {
        nonEmpty++;
      }
      if (doc?.cacheSource === "rule-based") usedFallback++;
      if (doc?.cacheSource === "Gemini") geminiServed++;
    }
    results = {
      mode: "fallback",
      requests: FALLBACK_RUNS,
      http_200: served,
      non_empty_results: nonEmpty,
      served_by_rule_based_fallback: usedFallback,
      served_by_gemini: geminiServed,
      latency: stats(times),
      note:
        geminiServed > 0
          ? "Some requests used Gemini, so the API key was valid. Restart the server with an invalid GEMINI_API_KEY and run again."
          : "All requests were served without Gemini.",
    };
  } else {
    // 1) Cache misses: mark the cache stale, then time a fresh generation.
    const gemini = [];
    const ruleBased = [];
    let failed = 0;
    for (let i = 0; i < MISS_RUNS; i++) {
      await markStale();
      const r = await timedGet(url, token);
      const doc = await getDoc();
      if (r.status !== 200) {
        failed++;
        continue;
      }
      (doc?.cacheSource === "Gemini" ? gemini : ruleBased).push(r.ms);
    }

    // 2) Cache hits: reuse the cache entry the last miss just created. Only
    //    generate another one (one more Gemini call) if that entry is unusable.
    const latest = await getDoc();
    if (!latest || latest.stale || latest.cacheSource !== "Gemini") {
      await markStale();
      await timedGet(url, token);
    }
    const before = await getDoc();
    const hits = [];
    for (let i = 0; i < HIT_RUNS; i++) {
      const r = await timedGet(url, token);
      if (r.status === 200) hits.push(r.ms);
    }
    const after = await getDoc();
    const regenerated =
      String(before?.cacheExpiresAt) !== String(after?.cacheExpiresAt);

    const missMedian = stats(gemini).median_ms;
    const hitMedian = stats(hits).median_ms;

    results = {
      mode: "latency",
      cache_miss_with_gemini: stats(gemini),
      cache_miss_served_by_fallback: stats(ruleBased),
      failed_miss_requests: failed,
      cache_hit: stats(hits),
      cache_source_for_hit_test: before?.cacheSource,
      hit_requests_that_regenerated_the_cache: regenerated ? "YES (invalid test)" : 0,
      speedup_median:
        missMedian && hitMedian ? `${round(missMedian / hitMedian)}x` : "n/a",
    };
  }

  console.log(JSON.stringify(results, null, 2));
  fs.writeFileSync(
    path.join(__dirname, "benchmark-results.json"),
    JSON.stringify(results, null, 2)
  );
  console.log("\nSaved to scripts/benchmark-results.json");
}

main()
  .catch((error) => {
    console.error("Benchmark failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect().catch(() => {}));