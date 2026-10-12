import { Battery, MapPin, Wifi } from "lucide-react";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <span className="pill">Prototype universitaire · IoT et IA</span>
          <h1>Une lunette qui guide, une plateforme qui rassure.</h1>
          <p className="lead">
            VisionAssist détecte les obstacles à hauteur de visage, décrit à voix haute les
            objets autour de la personne et permet à un proche de suivre ses déplacements en
            direct.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn btn-primary">
              Créer un compte proche
            </Link>
            <a href="#fonctionnement" className="btn btn-outline">
              Voir comment ça marche
            </a>
          </div>
        </div>

        <aside className="mock" aria-label="Exemple d'aperçu du tableau de bord">
          <div className="mock-bar">
            <span className="dot ok" /> Lunette de Sami · En ligne
          </div>
          <div className="mock-alert">
            <strong>Alerte confirmée</strong>
            <p>« Attention, panneau en hauteur, un mètre à droite. »</p>
            <small>Capteur de proximité et caméra concordent</small>
          </div>
          <ul className="mock-stats">
            <li>
              <Battery aria-hidden="true" /> Batterie 82 %
            </li>
            <li>
              <MapPin aria-hidden="true" /> Position mise à jour
            </li>
            <li>
              <Wifi aria-hidden="true" /> Connexion stable
            </li>
          </ul>
          <p className="mock-note">Exemple illustratif</p>
        </aside>
      </div>
    </section>
  );
}