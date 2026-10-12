import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { registerRequest } from "../api/auth";
import { getErrorMessage } from "../api/client";
import AuthLayout from "../components/AuthLayout";
import { useAuth } from "../hooks/useAuth";

export default function Register() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/app" replace />;

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await registerRequest(form);
      await login(form.email, form.password); // connexion directe après inscription
      navigate("/app");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Créer un compte"
      subtitle="Pour suivre et gérer la lunette d'un proche malvoyant."
    >
      <form onSubmit={handleSubmit}>
        <label>
          Nom complet
          <input
            autoComplete="name"
            value={form.full_name}
            onChange={update("full_name")}
            minLength={2}
            required
          />
        </label>
        <label>
          Email
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update("email")}
            required
          />
        </label>
        <label>
          Mot de passe (8 caractères minimum)
          <input
            type="password"
            autoComplete="new-password"
            value={form.password}
            onChange={update("password")}
            minLength={8}
            maxLength={72}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Création..." : "Créer mon compte"}
        </button>
      </form>
      <p className="switch">
        Déjà un compte ? <Link to="/login">Se connecter</Link>
      </p>
    </AuthLayout>
  );
}