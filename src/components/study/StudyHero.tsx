import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { asset } from "@/lib/assets";
import styles from "./StudyPage.module.css";

export function StudyHero({ copy }: { copy: { title: string; description: string } }) {
  return (
    <section className={styles.hero} aria-labelledby="study-title">
      <div className={styles.heroInner}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>Études à l’étranger</p>
          <h1 id="study-title">{copy.title || <>Votre avenir se joue <em>au-delà des frontières.</em></>}</h1>
          <p className={styles.intro}>
            {copy.description || "Choisissez votre université, préparez votre candidature et avancez dans vos démarches de visa avec l’accompagnement de Land Travel."}
          </p>
          <div className={styles.actions}>
            <Link className={styles.primary} href={routes.contact}>
              Demander une évaluation <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
            <a className={styles.secondary} href="#study-countries">
              Voir les destinations <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className={styles.heroPhoto}>
          <Image
            src={asset("study-campus-students.webp")}
            alt="Trois étudiants se promènent ensemble sur un campus universitaire"
            fill
            priority
            sizes="(max-width: 820px) 92vw, (max-width: 1280px) 48vw, 580px"
          />
        </div>
      </div>
    </section>
  );
}
