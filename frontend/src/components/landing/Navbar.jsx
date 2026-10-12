import { Glasses, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

const LINKS = [
  ["Fonctionnalités", "#fonctionnalites"],
  ["Comment ça marche", "#fonctionnement"],
  ["Pour qui", "#pour-qui"],
  ["Sécurité", "#securite"],
  ["FAQ", "#faq"],
];

export default function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="nav-brand">
          <Glasses aria-hidden="true" /> VisionAssist
        </Link>

        <nav
          id="menu-principal"
          className={`nav-links ${open ? "open" : ""}`}
          aria-label="Navigation principale"
        >
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          {!user && (
            <Link to="/login" className="only-mobile">
              Connexion
            </Link>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <Link to="/app" className="btn btn-primary">
              Mon espace
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary">
                Créer un compte
              </Link>
            </>
          )}
        </div>

        <button
          className="nav-toggle"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          aria-controls="menu-principal"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}