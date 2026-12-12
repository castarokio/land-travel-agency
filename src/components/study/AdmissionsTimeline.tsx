import styles from "./AdmissionsTimeline.module.css";
import pageStyles from "./StudyPage.module.css";

const steps = [
  {
    period: "Octobre - Novembre",
    title: "Orientation & Choix du Projet",
    desc: "Analyse des relevés, entretien d'orientation, choix des pays et universités cibles.",
    tags: ["Audit BAC", "Pays cibles", "Universités", "Budget"],
  },
  {
    period: "Décembre - Février",
    title: "Candidatures & Dossier",
    desc: "Lettres de motivation, CV académique, Campus France ou portails universitaires.",
    tags: ["Motivation", "CV", "Portails", "Dépôt"],
  },
  {
    period: "Mars - Avril",
    title: "Tests & Entretiens",
    desc: "Tests linguistiques, entretiens académiques et ajustement des choix selon les réponses.",
    tags: ["TCF / IELTS", "Entretien", "Suivi", "Relances"],
  },
  {
    period: "Mai - Septembre",
    title: "Visa & Départ",
    desc: "Acceptation, acompte, dossier consulaire, hébergement, billet et briefing avant départ.",
    tags: ["Acceptation", "Visa", "Logement", "Accueil"],
  },
];

export function AdmissionsTimeline() {
  return (
    <section className={styles.timeline} aria-labelledby="admissions-timeline-title">
      <div className={pageStyles.shell}>
        <h2 id="admissions-timeline-title">Votre calendrier d’admission</h2>
        <p className={styles.intro}>De l’orientation au départ, repérez les grandes étapes de votre projet d’études.</p>
        <ol className={styles.steps} role="list">
          {steps.map((step) => (
            <li className={styles.step} key={step.title}>
              <p className={styles.period}>{step.period}</p>
              <h3>{step.title}</h3>
              <p className={styles.description}>{step.desc}</p>
              <ul className={styles.tags}>
                {step.tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
