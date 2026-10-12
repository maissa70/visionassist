import { KeyRound, Lock, ShieldCheck, UserCheck } from "lucide-react";

const INTRO =
  "Une lunette connectée manipule des données sensibles. VisionAssist en limite l'accès.";

const POINTS = [
  {
    icon: Lock,
    title: "Mots de passe protégés",
    text: "Les mots de passe sont hachés : ils ne sont jamais stockés en clair.",
  },
  {
    icon: UserCheck,
    title: "Accès limité au proche concerné",
    text: "Chaque proche ne voit que les lunettes rattachées à son compte.",
  },
  {
    icon: KeyRound,
    title: "Lunette authentifiée",
    text: "Chaque lunette a sa propre clé : seules les lunettes enregistrées envoient des données.",
  },
  {
    icon: ShieldCheck,
    title: "Données personnelles maîtrisées",
    text: "La position et les images sont réservées aux personnes autorisées.",
  },
];

export default function Security() {
  return (
    <section id="securite" className="section alt">
      <div className="container security-grid">
        <div>
          <h2>La confiance, dès la conception</h2>
          <p>{INTRO}</p>
        </div>
        <ul className="check-list">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <Icon aria-hidden="true" />
              <div>
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}