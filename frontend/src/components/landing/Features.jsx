import { Activity, Camera, MapPin, Radar, Vibrate, Volume2 } from "lucide-react";

const TITLE = "Des fonctionnalités pensées pour l'autonomie et la tranquillité";
const INTRO =
  "De la détection d'obstacle au suivi par un proche, chaque brique répond à un besoin.";

const FEATURES = [
  {
    icon: Radar,
    title: "Détection d'obstacles",
    text: "Des capteurs de proximité surveillent l'espace devant le visage, hors de portée de la canne.",
  },
  {
    icon: Vibrate,
    title: "Alerte haptique directionnelle",
    text: "Les vibreurs gauche et droit réagissent aussitôt, avec une intensité liée à la distance.",
  },
  {
    icon: Volume2,
    title: "Description vocale",
    text: "Les objets reconnus sont décrits en français, par conduction osseuse ou écouteur.",
  },
  {
    icon: MapPin,
    title: "Suivi en temps réel",
    text: "Le proche voit la position du porteur sur une carte et retrouve ses trajets passés.",
  },
  {
    icon: Camera,
    title: "Historique des détections",
    text: "Images, objets reconnus, scores de confiance et temps de traitement sont conservés.",
  },
  {
    icon: Activity,
    title: "Alertes plus fiables",
    text: "La fusion capteur et caméra confirme les obstacles et limite les fausses alertes.",
  },
];

export default function Features() {
  return (
    <section id="fonctionnalites" className="section">
      <div className="container">
        <header className="section-head">
          <h2>{TITLE}</h2>
          <p>{INTRO}</p>
        </header>
        <div className="grid-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="feature">
              <span className="icon-box">
                <Icon aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}