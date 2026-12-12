import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { getTourismDestinations } from "@/lib/content/public-content";
import { asset } from "@/lib/assets";
import styles from "./TourismPage.module.css";

const defaultMetadata: Metadata = {
  title: "Tourisme et circuits organisés | Land Travel Agency",
  description: "Explorez les circuits régionaux et les séjours internationaux de Land Travel.",
};

export const generateMetadata = () => websiteMetadata("tourism", defaultMetadata);

const travelOptions = [
  {
    title: "Circuits régionaux",
    description: "Explorez le Sahara, les médinas et les montagnes de l’Atlas lors d’un circuit organisé ou d’un court séjour.",
    image: "local-desert-sunset.webp",
    href: routes.localTourism,
    action: "Voir les circuits régionaux",
  },
  {
    title: "Séjours internationaux",
    description: "Choisissez un séjour à l’étranger avec des options de vols, d’hébergement et de transferts selon la formule.",
    image: "intl-istanbul-bosphorus.webp",
    href: routes.internationalTourism,
    action: "Voir les séjours internationaux",
  },
];

export default async function TourismPage() {
  const { pages } = await readWebsite();
  const copy = pages.tourism;
  const destinations = await getTourismDestinations();

  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="tourism-title">
        <Image
          src={asset("tourism-djanet-cover.webp")}
          alt="Falaises et dunes du Sahara près de Djanet, en Algérie"
          fill
          priority
          sizes="100vw"
          className={styles.heroPhoto}
        />
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Tourisme Land Travel</p>
            <h1 id="tourism-title">{copy.title || "Du Sahara aux horizons lointains"}</h1>
            <p>{copy.description || "Explorez nos circuits régionaux et nos séjours à l’étranger. Un conseiller peut vous aider à trouver le voyage adapté à vos dates et à votre budget."}</p>
            <div className={styles.actions}>
              <a href="#circuits" className={styles.heroButton}>Explorer les voyages <ArrowDown size={18} aria-hidden="true" /></a>
              <Link href={routes.contact} className={styles.heroLink}>Parler à un conseiller <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
          <span className={styles.location}>Djanet, Algérie</span>
        </div>
      </section>

      <section className={styles.section} id="circuits" aria-labelledby="tourism-options">
        <div className={styles.shell}>
          <h2 id="tourism-options">Quel voyage vous tente ?</h2>
          <div className={styles.options}>
            {travelOptions.map((option) => (
              <article key={option.href} className={styles.option}>
                <div className={styles.optionPhoto}>
                  <Image src={asset(option.image)} alt="" fill sizes="(max-width: 720px) 92vw, 46vw" />
                </div>
                <div className={styles.optionCopy}>
                  <h3>{option.title}</h3>
                  <p>{option.description}</p>
                  <Link href={option.href} className={styles.textLink}>
                    {option.action} <ArrowUpRight size={19} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {destinations.length > 0 && (
        <section className={styles.destinationSection} aria-labelledby="tourism-destinations">
          <div className={styles.shell}>
            <div className={styles.sectionHeading}>
              <h2 id="tourism-destinations">Destinations à explorer</h2>
              <Link href={routes.internationalTourism} className={styles.textLink}>
                Voir les séjours à l’étranger <ArrowUpRight size={19} aria-hidden="true" />
              </Link>
            </div>
            <div className={styles.destinations}>
              {destinations.slice(0, 4).map((destination) => (
                <article key={destination.id} className={styles.destination}>
                  <div className={styles.destinationPhoto}>
                    <Image src={destination.image} alt="" fill sizes="(max-width: 560px) 92vw, (max-width: 1000px) 46vw, 23vw" />
                  </div>
                  <div className={styles.destinationCopy}>
                    <h3>
                      <Link href={routes.tourism + "/destinations/" + destination.id}>
                        {destination.name} <ArrowUpRight size={17} aria-hidden="true" />
                      </Link>
                    </h3>
                    <p>{destination.shortDesc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
      <SiteBlocks blocks={copy.blocks} />
    </div>
  );
}
