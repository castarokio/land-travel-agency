import { Check } from "lucide-react";
import styles from "./StudyPage.module.css";

export function RequirementsChecklist() {
  const admissionsDocs = [
    "Dernier diplôme obtenu (Baccalauréat, Licence, Master)",
    "Relevés de notes officiels des 3 dernières années d'études",
    "Lettre de motivation rédigée avec soin (spécifique au projet)",
    "Curriculum Vitae (CV) académique à jour",
    "Attestations de niveau de langue (DELF, TCF, IELTS, TOEFL)",
    "Lettres de recommandation d'enseignants (fortement conseillées)"
  ];

  const visaDocs = [
    "Attestation de pré-inscription ou lettre d'acceptation officielle",
    "Justificatif d'hébergement pour les 3 premiers mois minimum",
    "Preuve de ressources financières suffisantes (Compte bloqué ou garant)",
    "Prise en charge financière légalisée (si garant familial)",
    "Passeport en cours de validité (plus de 15 mois restants)",
    "Formulaire de demande de visa de long séjour dûment complété"
  ];

  const groups = [
    { title: "Admission universitaire", documents: admissionsDocs },
    { title: "Demande de visa étudiant", documents: visaDocs },
  ];

  return (
    <section className={styles.contentSection + " " + styles.checklist} aria-labelledby="study-checklist-title">
      <div className={styles.shell}>
        <header className={styles.sectionHeading}>
          <h2 id="study-checklist-title">Les documents à préparer</h2>
          <p>Préparez les pièces de vos dossiers universitaire et consulaire avant de déposer votre candidature.</p>
        </header>
        <div className={styles.checklistGrid}>
          {groups.map(({ title, documents }) => (
            <article className={styles.checklistCard} key={title}>
              <h3>{title}</h3>
              <ul>
                {documents.map((document) => (
                  <li key={document}>
                    <Check size={17} aria-hidden="true" />
                    {document}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
