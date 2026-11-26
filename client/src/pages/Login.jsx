import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import API from "../services/api";

const fields = [
  { name: "email", label: "Email address", type: "email", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "current-password" },
];

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending) return;

    setPending(true);
    setError("");

    try {
      const { data } = await API.post("/auth/login", formData);

      localStorage.setItem("token", data.token);
      localStorage.setItem("userId", data._id);
      localStorage.setItem("name", data.name);
      localStorage.setItem("role", data.role);

      navigate(data.role === "admin" ? "/admin" : "/profile");
    } catch (requestError) {
      setError(requestError.response?.status === 401
        ? "Invalid email or password."
        : "Couldn't sign in. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthForm
      title="Sign in"
      notice={location.state?.registered ? "Account created. Sign in to continue." : ""}
      fields={fields}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      pending={pending}
      pendingLabel="Signing in…"
      error={error}
      alternate={{ prompt: "New to InternFlow?", to: "/register", label: "Create an account" }}
    />
  );
}

export default Login;
