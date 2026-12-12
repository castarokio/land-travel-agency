import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import { Metadata } from "next";
import { MotionPageShell } from "@/components/ui/MotionPageShell";
import { StudyHero } from "@/components/study/StudyHero";
import { StudyCountryGrid } from "@/components/study/StudyCountryGrid";
import { RequirementsChecklist } from "@/components/study/RequirementsChecklist";
import { AdmissionsTimeline } from "@/components/study/AdmissionsTimeline";
import { StudyFAQ } from "@/components/study/StudyFAQ";
import { FinalCTA } from "@/components/ui/FinalCTA";
import { routes } from "@/constants/routes";
import styles from "@/components/study/StudyPage.module.css";

const defaultMetadata: Metadata = {
  title: "Études à l'étranger | Land Travel Agency",
  description: "Dossiers Campus France, admissions universitaires internationales, comptes bloqués et accompagnement visa étudiant de A à Z.",
};

export const generateMetadata = () => websiteMetadata("study", defaultMetadata);

export default async function StudyAbroadPage() {
  const { pages, faqs } = await readWebsite();
  return (
    <MotionPageShell className={styles.page}>
      <StudyHero copy={pages.study} />
      <StudyCountryGrid />
      <RequirementsChecklist />
      <AdmissionsTimeline />
      {faqs.study.length > 0 && <StudyFAQ items={faqs.study} />}
      
      <FinalCTA
        title="Prêt à lancer votre projet d'études ?"
        description="Remplissez notre formulaire d'évaluation académique en ligne pour recevoir un premier diagnostic gratuit de votre profil d'admissions."
        primaryLabel="Lancer mon évaluation académique"
        primaryHref={routes.contact}
        secondaryLabel="Explorer les universités"
        secondaryHref={routes.universities}
      />
      <SiteBlocks blocks={pages.study.blocks} />
    </MotionPageShell>
  );
}
