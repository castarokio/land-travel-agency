import { getUniversities } from "@/lib/content/public-content";
import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { UniversityList } from "@/components/universities/UniversityList";
import { routes } from "@/constants/routes";
import { asset } from "@/lib/assets";
import styles from "../legal-pages.module.css";

const defaultMetadata: Metadata = {
  title: "Annuaire des universités | Land Travel",
  description: "Comparez les établissements par pays, spécialité et langue d’enseignement.",
};

export const generateMetadata = () => websiteMetadata("universities", defaultMetadata);

export default async function UniversitiesPage() {
  const [{ pages }, universities] = await Promise.all([readWebsite(), getUniversities()]);
  const copy = pages.universities;
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <section className={styles.feature} aria-labelledby="university-title">
          <div>
            <h1 className={styles.title} id="university-title">{copy.title || "Trouver une université"}</h1>
            <p className={styles.intro}>{copy.description || "Explorez les établissements du catalogue et comparez leurs programmes, leurs langues d’enseignement et leurs frais."}</p>
            <a className={styles.action} href="#annuaire">Consulter l’annuaire <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <div className={styles.featurePhoto}>
            <Image src={asset("study-campus-students.webp")} alt="Étudiants dans une allée de campus" fill priority sizes="(max-width: 760px) 92vw, 46vw" />
          </div>
        </section>
        <section className={styles.block} id="annuaire" aria-labelledby="directory-title">
          <h2 id="directory-title">Annuaire des universités</h2>
          <UniversityList universities={universities} />
        </section>
        <section className={styles.block}>
          <h2>Besoin d’aide pour choisir ?</h2>
          <Link className={styles.action} href={routes.programFinder}>Trouver mon programme <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </section>
      </div>
      <SiteBlocks blocks={copy.blocks} />
    </main>
  );
}
