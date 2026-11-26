import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, studentOnly = false }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (studentOnly && localStorage.getItem("role") === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

export default ProtectedRoute;