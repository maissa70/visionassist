import { Glasses } from "lucide-react";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="footer-brand">
            <Glasses aria-hidden="true" /> VisionAssist
          </p>
          <p>
            Prototype universitaire de lunette intelligente pour personnes malvoyantes,
            réalisé par une équipe de trois étudiants.
          </p>
        </div>
        <nav aria-label="Liens du pied de page">
          <a href="#fonctionnalites">Fonctionnalités</a>
          <a href="#fonctionnement">Comment ça marche</a>
          <a href="#securite">Sécurité</a>
          <a href="#faq">FAQ</a>
        </nav>
      </div>
      <p className="footer-copy">
        © {new Date().getFullYear()} VisionAssist. Tous droits réservés.
      </p>
    </footer>
  );
}