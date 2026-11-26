import { Link } from "react-router-dom";

const features = [
  {
    title: "Browse internships",
    description: "Search listings and filter by skills, location, company, or eligibility.",
  },
  {
    title: "Get recommendations",
    description: "See internships matched to your profile and why they might be a fit.",
  },
  {
    title: "Track applications",
    description: "Keep your applications and their latest statuses in one place.",
  },
];

export default function Landing() {
  return (
    <div className="min-h-dvh bg-slate-50 text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <nav aria-label="Main navigation" className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-center gap-2.5 rounded-lg font-bold">
            {/* <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-indigo-700 text-white">
              InternFlow
            </span> */}
            InternFlow
          </Link>
          <div className="flex items-center gap-2 text-sm font-semibold sm:gap-4">
            <Link to="/login" className="rounded-lg px-2 py-2.5 text-slate-700 hover:text-indigo-700 sm:px-3">
              Sign in
            </Link>
            <Link to="/register" className="rounded-lg bg-indigo-700 px-3 py-2.5 text-white hover:bg-indigo-800 sm:px-4">
              Create account
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="bg-[radial-gradient(ellipse_at_top,#e0e7ff,transparent_72%)] px-5 pb-16 pt-20 text-center sm:px-8 sm:pb-24 sm:pt-28">
          <h1 className="mx-auto max-w-3xl text-4xl font-bold leading-[1.08] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Find internships that <span className="text-indigo-700">fit you.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Explore openings, get recommendations based on your skills and interests,
            and keep track of where you’ve applied.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition-colors hover:bg-indigo-800"
          >
            Create your account <span aria-hidden="true" className="ml-2">→</span>
          </Link>
        </section>

        <section aria-label="What you can do with InternFlow" className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
          <ul className="grid divide-y divide-slate-200 border-y border-slate-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {features.map(({ title, description }) => (
              <li key={title} className="py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                <h2 className="font-semibold text-slate-900">{title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
