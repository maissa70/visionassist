import { Glasses } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ROLE_LABELS = {
  caregiver: "Proche / aidant",
  admin: "Administrateur",
};

export default function Dashboard() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="app-header">
        <Link to="/" className="auth-brand">
          <Glasses aria-hidden="true" /> VisionAssist
        </Link>
        <button className="btn btn-outline" onClick={logout}>
          Se déconnecter
        </button>
      </header>
      <main className="app-main">
        <section className="panel">
          <h1>Bonjour {user.full_name}</h1>
          <span className="badge">{ROLE_LABELS[user.role] ?? user.role}</span>
          <ul className="profile-list">
            <li>
              <strong>Email :</strong> {user.email}
            </li>
          </ul>
        </section>
      </main>
    </>
  );
}