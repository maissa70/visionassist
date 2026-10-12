const QUESTIONS = [
  {
    q: "Le porteur a-t-il besoin d'un compte ?",
    a: "Non. Le porteur utilise uniquement la lunette. C'est le proche qui gère le compte et le suivi.",
  },
  {
    q: "Comment rattacher une lunette à mon compte ?",
    a: "Créez votre compte, cliquez sur Ajouter ma lunette et saisissez le code imprimé sur la boîte.",
  },
  {
    q: "Que se passe-t-il si le réseau est coupé ?",
    a: "Les vibrations restent actives. La description vocale et le suivi demandent une connexion.",
  },
  {
    q: "Plusieurs proches peuvent-ils suivre la même personne ?",
    a: "C'est une extension prévue : le proche responsable pourra inviter d'autres proches.",
  },
  {
    q: "Qui peut voir la position du porteur ?",
    a: "Les proches rattachés à la lunette, et l'équipe d'administration pour le dépannage.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="section">
      <div className="container">
        <header className="section-head">
          <h2>Questions fréquentes</h2>
        </header>
        <div className="faq">
          {QUESTIONS.map(({ q, a }) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}