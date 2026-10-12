import { Link } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";

export default function Cta() {
  const { user } = useAuth();

  return (
    <section className="cta">
      <div className="container">
        <h2>Prêt à suivre votre proche en toute sérénité ?</h2>
        <p>
          Créez votre compte, rattachez la lunette grâce au code imprimé sur sa boîte et
          retrouvez position, alertes et historique au même endroit.
        </p>
        <div className="hero-cta">
          {user ? (
            <Link to="/app" className="btn btn-light">
              Accéder à mon espace
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-light">
                Créer un compte
              </Link>
              <Link to="/login" className="btn btn-outline">
                Connexion
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}