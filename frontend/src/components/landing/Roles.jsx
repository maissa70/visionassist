import { Glasses, ShieldCheck, Users } from "lucide-react";

const INTRO = "Chacun a un rôle clair, et le porteur n'a rien à configurer.";

const ROLES = [
  {
    icon: Glasses,
    title: "Le porteur",
    text: "La lunette est son interface : vibrations et voix. Aucun compte, aucun écran à gérer.",
  },
  {
    icon: Users,
    title: "Le proche",
    text: "Il crée son compte, rattache la lunette et suit position, alertes et historique.",
  },
  {
    icon: ShieldCheck,
    title: "L'équipe VisionAssist",
    text: "Elle prépare les lunettes, supervise la plateforme et dépanne en cas de problème.",
  },
];

export default function Roles() {
  return (
    <section id="pour-qui" className="section">
      <div className="container">
        <header className="section-head">
          <h2>Pour qui ?</h2>
          <p>{INTRO}</p>
        </header>
        <div className="grid-3">
          {ROLES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="role-card">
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