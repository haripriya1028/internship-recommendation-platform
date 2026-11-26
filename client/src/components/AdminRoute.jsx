import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API from "../services/api";

function AdminRoute({ children }) {
  const token = localStorage.getItem("token");
  const [access, setAccess] = useState("checking");

  useEffect(() => {
    if (!token) return;

    const controller = new AbortController();
    API.get("/auth/admin-session", { signal: controller.signal })
      .then(() => {
        if (!controller.signal.aborted) setAccess("allowed");
      })
      .catch((error) => {
        if (controller.signal.aborted) return;

        const status = error.response?.status;
        if (status === 403) {
          // Correct stale role information used by the navigation.
          localStorage.removeItem("role");
          setAccess("forbidden");
        } else if (status === 401) {
          localStorage.removeItem("token");
          setAccess("signed-out");
        } else {
          setAccess("unavailable");
        }
      });
    return () => controller.abort();
  }, [token]);

  if (!token || access === "signed-out") return <Navigate to="/login" replace />;
  if (access === "forbidden") return <Navigate to="/profile" replace />;
  if (access === "unavailable") {
    return <p role="alert" className="p-6">Couldn't verify admin access. Refresh to try again.</p>;
  }
  if (access !== "allowed") {
    return <p role="status" className="p-6">Checking admin access…</p>;
  }

  return children;
}

export default AdminRoute;
