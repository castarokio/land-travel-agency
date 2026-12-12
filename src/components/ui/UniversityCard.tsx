import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { University } from "@/types";
import { routes } from "@/constants/routes";
import styles from "@/components/universities/UniversityList.module.css";

interface UniversityCardProps {
  university: University;
}

export function UniversityCard({ university }: UniversityCardProps) {
  const query = new URLSearchParams({ service: "study-abroad", university: university.name });
  return (
    <article className={styles.card}>
      <p className={styles.location}><MapPin size={16} aria-hidden="true" /> {[university.city, university.country].filter(Boolean).join(", ")}</p>
      <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem", overflowWrap: "anywhere" }}>
        {university.logo && <Image unoptimized width={32} height={32} style={{ objectFit: "contain" }} src={university.logo} alt="" />}
        {university.name}
      </h3>
      <dl className={styles.facts}>
        <div><dt>Frais de scolarité</dt><dd>{university.tuition}</dd></div>
        <div><dt>Langue d’enseignement</dt><dd>{university.language}</dd></div>
        {university.ranking && <div><dt>Classement</dt><dd>{university.ranking}</dd></div>}
        {university.status && <div><dt>Distinction</dt><dd>{university.status}</dd></div>}
      </dl>
      {university.programs.length > 0 && (
        <ul className={styles.programs} aria-label="Exemples de programmes">
          {university.programs.slice(0, 3).map((program) => <li key={program}>{program}</li>)}
        </ul>
      )}
      <Link className={styles.cardLink} href={routes.contact + "?" + query.toString()}>
        Se renseigner <ArrowUpRight size={17} aria-hidden="true" />
      </Link>
    </article>
  );
}
