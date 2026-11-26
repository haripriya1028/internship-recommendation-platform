import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import API from "../services/api";

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "username" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
];

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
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
      await API.post("/auth/register", formData);
      navigate("/login", { state: { registered: true } });
    } catch {
      setError("Couldn't create your account. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthForm
      title="Create account"
      fields={fields}
      values={formData}
      onChange={handleChange}
      onSubmit={handleSubmit}
      pending={pending}
      pendingLabel="Creating account…"
      error={error}
      alternate={{ prompt: "Already have an account?", to: "/login", label: "Sign in" }}
    />
  );
}

export default Register;
