import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";
import { routes } from "@/constants/routes";
import { asset } from "@/lib/assets";
import styles from "./services.module.css";

const defaultMetadata: Metadata = {
  title: "Nos services | Land Travel Agency",
  description: "Études à l’étranger, circuits, séjours, Omra et préparation de votre dossier de visa avec Land Travel.",
};

export const generateMetadata = () => websiteMetadata("services", defaultMetadata);

const offers = [
  {
    id: "admission",
    title: "Études à l’étranger",
    description: "Choisissez un pays et une université, préparez votre candidature et organisez vos démarches de visa étudiant.",
    image: "study-campus-students.webp",
    href: routes.studyAbroad,
    action: "Préparer mon projet d’études",
  },
  {
    id: "voyages",
    title: "Tourisme et circuits",
    description: "Comparez des circuits en Algérie et des séjours à l’étranger, avec les prestations prévues pour chaque offre.",
    image: "tourism-djanet-cover.webp",
    href: routes.tourism,
    action: "Explorer les voyages",
  },
  {
    id: "pelerinage",
    title: "Omra",
    description: "Comparez les formules pour La Mecque et Médine, leurs hébergements et les visites prévues pendant le séjour.",
    image: "omra-kaaba-cover.webp",
    href: routes.omra,
    action: "Découvrir les formules Omra",
  },
  {
    id: "visa",
    title: "Visa et préparation du départ",
    description: "Faites le point sur vos justificatifs, vos rendez-vous, l’assurance et les réservations à préparer avant de partir.",
    image: "airport.webp",
    href: routes.contact,
    action: "Parler de mon dossier",
  },
];

const steps = [
  {
    id: "orientation",
    title: "Faire le point",
    description: "Présentez votre projet, votre budget, vos dates et les démarches déjà engagées.",
  },
  {
    id: "hebergement",
    title: "Comparer les options",
    description: "Nous examinons avec vous les destinations, les hébergements ou les programmes et les pièces à préparer.",
  },
  {
    id: "accompagnement",
    title: "Préparer la suite",
    description: "Votre conseiller vous aide à suivre vos démarches, vos réservations et les dernières étapes avant le départ.",
  },
];

const faqs = [
  {
    question: "Comment choisir une destination qui me convient ?",
    answer: "Nous partons de votre projet, de votre budget et de vos dates pour comparer les options adaptées à votre situation.",
  },
  {
    question: "Pouvez-vous m’aider pour l’admission et le visa étudiant ?",
    answer: "Oui. L’accompagnement couvre le choix des universités, la préparation des candidatures et la vérification des pièces de votre dossier de visa.",
  },
  {
    question: "Qu’est-ce qui est compris dans un voyage ou une Omra ?",
    answer: "Chaque offre indique les prestations prévues, par exemple les vols, les hôtels, les transferts ou les visites. Consultez la formule qui vous intéresse pour comparer le détail.",
  },
  {
    question: "Puis-je demander un séjour sur mesure ?",
    answer: "Oui. Indiquez au conseiller les dates, la destination, le nombre de voyageurs et vos préférences pour préparer votre devis.",
  },
  {
    question: "Quand commencer les démarches ?",
    answer: "Prenez contact dès que vous connaissez votre période de départ ou de rentrée. Les échéances dépendent du pays, de l’université et des démarches à prévoir.",
  },
  {
    question: "Puis-je être accompagné après l’admission ou la réservation ?",
    answer: "Oui. Votre conseiller peut faire le point sur les démarches restantes, l’hébergement, les réservations et les documents à garder à portée de main avant le départ.",
  },
];

export default async function ServicesPage() {
  const { pages } = await readWebsite();
  const copy = pages.services;
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="services-title">
        <div className={styles.shell + " " + styles.heroLayout}>
          <div className={styles.heroCopy}>
            <h1 id="services-title">{copy.title || "Nos services pour préparer votre départ"}</h1>
            <p>{copy.description || "Études, tourisme, Omra ou dossier de visa. Trouvez l’accompagnement adapté à votre projet."}</p>
            <div className={styles.actions}>
              <a href="#nos-services" className={styles.button}>
                Voir les services <ArrowDown size={17} aria-hidden="true" />
              </a>
              <Link href={routes.contact} className={styles.link}>
                Parler à un conseiller <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className={styles.heroPhoto}>
            <Image src={asset("hero-travel-agent.webp")} alt="" fill priority sizes="(max-width: 780px) 92vw, 48vw" />
          </div>
        </div>
      </section>

      <section className={styles.section} id="nos-services" aria-labelledby="services-offers-title">
        <div className={styles.shell}>
          <h2 id="services-offers-title">De quoi avez-vous besoin ?</h2>
          <div className={styles.offers}>
            {offers.map((offer) => (
              <article className={styles.offer} key={offer.id} id={offer.id}>
                <div className={styles.offerPhoto}>
                  <Image src={asset(offer.image)} alt="" fill sizes="(max-width: 650px) 92vw, 46vw" />
                </div>
                <div className={styles.offerCopy}>
                  <h3>{offer.title}</h3>
                  <p>{offer.description}</p>
                  <Link href={offer.href} className={styles.link}>
                    {offer.action} <ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.process} aria-labelledby="services-process-title">
        <div className={styles.shell}>
          <h2 id="services-process-title">Comment se passe l’accompagnement ?</h2>
          <ol className={styles.steps} role="list">
            {steps.map((step) => (
              <li className={styles.step} id={step.id} key={step.id}>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.section} aria-labelledby="services-faq-title">
        <div className={styles.shell + " " + styles.faq}>
          <h2 id="services-faq-title">Questions fréquentes</h2>
          <div className={styles.questions}>
            {faqs.map(({ question, answer }) => (
              <details key={question} className={styles.question}>
                <summary>{question} <ChevronDown size={20} aria-hidden="true" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
          <Link href={routes.contact} className={styles.button}>
            Poser une autre question <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <SiteBlocks blocks={copy.blocks} />
    </div>
  );
}
