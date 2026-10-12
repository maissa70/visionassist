const INTRO = "Du déballage de la lunette au suivi quotidien, en quatre étapes.";

const STEPS = [
  {
    title: "Une lunette préparée",
    text: "L'équipe enregistre la lunette et imprime un code d'appairage sur sa boîte.",
  },
  {
    title: "Un compte pour le proche",
    text: "Le proche crée son compte, saisit le code et indique le prénom du porteur.",
  },
  {
    title: "Un guidage au quotidien",
    text: "Vibration immédiate en cas d'obstacle, puis description vocale de la scène.",
  },
  {
    title: "Un suivi à distance",
    text: "Position, alertes et historique sont consultables depuis le tableau de bord.",
  },
];

export default function HowItWorks() {
  return (
    <section id="fonctionnement" className="section alt">
      <div className="container">
        <header className="section-head">
          <h2>Comment ça marche</h2>
          <p>{INTRO}</p>
        </header>
        <ol className="steps">
          {STEPS.map(({ title, text }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}