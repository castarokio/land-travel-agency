import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Compass, GraduationCap, MapPin, MoonStar } from "lucide-react";
import { routes } from "@/constants/routes";
import { asset } from "@/lib/assets";
import { AboutMotion } from "./AboutMotion";
import styles from "./about.module.css";

const defaultMetadata: Metadata = {
  title: "À propos de Land Travel | Notre agence à Tizi Ouzou",
  description: "Découvrez l’équipe de Land Travel et notre accompagnement pour les études à l’étranger, les voyages et l’Omra.",
};

export const generateMetadata = () => websiteMetadata("about", defaultMetadata);

const services = [
  {
    id: "etudes",
    title: "Études à l’étranger",
    description: "Comparez les pays et les universités, puis préparez votre candidature et les pièces de votre dossier de visa étudiant.",
    href: routes.studyAbroad,
    label: "Explorer les études",
    icon: GraduationCap,
  },
  {
    id: "voyages",
    title: "Tourisme et circuits",
    description: "Choisissez un circuit en Algérie ou un séjour à l’étranger selon vos dates, votre budget et vos envies.",
    href: routes.tourism,
    label: "Voir les voyages",
    icon: Compass,
  },
  {
    id: "omra",
    title: "Pèlerinage Omra",
    description: "Comparez les formules, les hébergements et les visites prévues à La Mecque et à Médine.",
    href: routes.omra,
    label: "Voir les formules",
    icon: MoonStar,
  },
];

const photos = [
  { file: "study-campus-students.webp", alt: "Étudiants sur un campus universitaire" },
  { file: "hero-study-consultation.webp", alt: "Échange autour d’un projet d’études" },
  { file: "tourism-djanet-cover.webp", alt: "Dunes et falaises près de Djanet" },
];

const team = [
  { name: "El Hadj Belkacem", initials: "EB", role: "Fondateur et directeur général", detail: "Coordination de l’agence et accompagnement des pèlerinages Omra." },
  { name: "Dr. Sofia Merah", initials: "SM", role: "Directrice du conseil académique", detail: "Orientation, dossiers d’admission et démarches Campus France." },
  { name: "Riad Kaced", initials: "RK", role: "Responsable tourisme", detail: "Organisation de séjours internationaux et de circuits dans le Sahara." },
];

export default async function AboutPage() {
  const { pages, brand } = await readWebsite();
  const copy = pages.about;
  return (
    <AboutMotion className={styles.page}>
      <header className={styles.intro} aria-labelledby="about-title">
        <div className={styles.container}>
          <p className={styles.eyebrow}>À propos de {brand.name}</p>
          <h1 id="about-title" data-about-intro>{copy.title || "Votre agence pour étudier et voyager"}</h1>
          <p className={styles.lead} data-about-intro>
            {copy.description || "Depuis Tizi Ouzou, notre équipe vous aide à préparer vos études à l’étranger, votre prochain voyage ou votre pèlerinage Omra."}
          </p>
          <div className={styles.actions}>
            <Link className={styles.primaryButton} href={routes.contact}>Parler à un conseiller <ArrowUpRight size={17} aria-hidden="true" /></Link>
            <a className={styles.secondaryButton} href="#histoire">Découvrir l’agence <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
        </div>
      </header>

      <section id="histoire" className={styles.story} aria-labelledby="story-title">
        <div className={styles.container + " " + styles.storyGrid}>
          <div className={styles.storyCopy}>
            <h2 id="story-title">Un conseiller à vos côtés avant le départ</h2>
            <p>Au premier rendez-vous, nous faisons le point sur vos dates, votre budget et vos démarches. Vous pouvez ensuite comparer les options et savoir quels documents ou réservations préparer.</p>
            <p>Nous vous accueillons à l’agence et pouvons aussi vous accompagner à distance.</p>
            <a className={styles.storyLink} href="#accompagnement">Voir les accompagnements <ArrowDown size={17} aria-hidden="true" /></a>
          </div>
          <div className={styles.mosaic} data-about-mosaic>
            {photos.map((photo, index) => (
              <div className={styles.mosaicPhoto} data-about-tile key={photo.file}>
                <Image
                  src={asset(photo.file)}
                  alt={photo.alt}
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(max-width: 630px) 85vw, (max-width: 840px) 55vw, 34vw"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="accompagnement" className={styles.services} aria-labelledby="services-about-title">
        <div className={styles.container}>
          <header className={styles.sectionHeading}>
            <h2 id="services-about-title">Comment pouvons-nous vous aider ?</h2>
            <p>Choisissez votre projet pour voir les étapes, les offres ou les documents à préparer.</p>
          </header>
          <div className={styles.cards}>
            {services.map(({ id, title, description, href, label, icon: Icon }) => (
              <article className={styles.serviceCard} id={id} key={id}>
                <span className={styles.serviceIcon}><Icon size={25} aria-hidden="true" /></span>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link className={styles.cardLink} href={href}>{label} <ArrowUpRight size={17} aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.team} aria-labelledby="team-title">
        <div className={styles.container}>
          <header className={styles.teamHeading}><h2 id="team-title">Rencontrez notre équipe</h2></header>
          <div className={styles.cards}>
            {team.map((member) => (
              <article className={styles.person} key={member.name}>
                <span className={styles.initials} aria-hidden="true">{member.initials}</span>
                <h3>{member.name}</h3>
                <p className={styles.role}>{member.role}</p>
                <p>{member.detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.office} aria-labelledby="office-title">
        <div className={styles.container + " " + styles.officeGrid}>
          <div>
            <p className={styles.eyebrow}><MapPin size={16} aria-hidden="true" /> Kabylie, Algérie</p>
            <h2 id="office-title">Notre agence à Tizi Ouzou</h2>
            <p>Vous pouvez nous rendre visite ou contacter un conseiller pour préparer votre projet à distance.</p>
            <Link className={styles.primaryButton} href={routes.contact}>Coordonnées et horaires <ArrowUpRight size={17} aria-hidden="true" /></Link>
          </div>
          <div className={styles.officePhoto}>
            <Image src={asset("about-tizi-ouzou.webp")} alt="Un village de Tizi Ouzou au pied des montagnes" fill sizes="(max-width: 840px) 90vw, 47vw" />
          </div>
        </div>
      </section>
      <SiteBlocks blocks={copy.blocks} />
    </AboutMotion>
  );
}
