import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { routes } from "@/constants/routes";
import { asset } from "@/lib/assets";
import { readPublishedOffers } from "@/lib/offers/public";
import { defaultOfferImages, offerAvailability, offerPrice } from "@/lib/offers/model";
import styles from "../legal-pages.module.css";

const defaultMetadata = {
  title: "Offres et accompagnement | Land Travel",
  description: "Accédez aux circuits, séjours, formules Omra et services d’orientation de Land Travel.",
};

export const generateMetadata = () => websiteMetadata("offers", defaultMetadata);

const offers = [
  { title: "Circuits en Algérie", text: "Djanet, Alger, Tipaza, Oran et le Djurdjura.", image: "tourism-djanet-cover.webp", href: routes.localTourism },
  { title: "Séjours à l’étranger", text: "Comparez les destinations, les durées et les prestations.", image: "intl-maldives-resort.webp", href: routes.internationalTourism },
  { title: "Formules Omra", text: "Comparez les hôtels et services des formules Confort, Prestige et sur mesure.", image: "omra-kaaba-cover.webp", href: routes.omra },
  { title: "Études à l’étranger", text: "Préparez votre orientation, votre admission et votre dossier de visa.", image: "study-campus-students.webp", href: routes.studyAbroad },
];

export default async function OffersPage() {
  const { pages } = await readWebsite();
  const copy = pages.offers;
  const catalog = [...await readPublishedOffers()].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <h1 className={styles.title}>{copy.title || "Nos offres"}</h1>
        <p className={styles.intro}>{copy.description || "Retrouvez les circuits, séjours et formules de Land Travel, ainsi que l’accompagnement pour les études à l’étranger."}</p>
        <div className={styles.grid}>
          {offers.map((offer) => (
            <article className={styles.offer} key={offer.href}>
              <div className={styles.offerPhoto}>
                <Image src={asset(offer.image)} alt="" fill sizes="(max-width: 680px) 92vw, 46vw" />
              </div>
              <div className={styles.panel}>
                <h2>{offer.title}</h2>
                <p>{offer.text}</p>
                <Link className={styles.action} href={offer.href} aria-label={"Voir " + offer.title}>Voir les détails <ArrowUpRight size={17} aria-hidden="true" /></Link>
              </div>
            </article>
          ))}
        </div>
        {catalog.length > 0 && (
          <section className={styles.document} aria-labelledby="published-catalog-title">
            <h2 id="published-catalog-title">Séjours et formules disponibles</h2>
            <div className={styles.grid}>
              {catalog.map((offer) => (
                <article className={styles.offer} key={offer.id}>
                  <div className={styles.offerPhoto}>
                    <Image src={offer.image_url || defaultOfferImages[offer.type]} unoptimized={Boolean(offer.image_url?.startsWith("http"))} alt="" fill sizes="(max-width: 680px) 92vw, 46vw" />
                  </div>
                  <div className={styles.panel}>
                    <h3>{offer.title}</h3>
                    {offer.duration && <p>{offer.duration}</p>}
                    <p><strong>{offerPrice(offer)}</strong>{offerAvailability(offer) !== "open" && " · Devis fermé"}</p>
                    <Link className={styles.action} href={"/offers/" + encodeURIComponent(offer.id)} aria-label={"Voir " + offer.title}>Voir les détails <ArrowUpRight size={17} aria-hidden="true" /></Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
        <Link className={styles.action} href={routes.services + "#visa"}>Voir l’assistance visa <ArrowUpRight size={17} aria-hidden="true" /></Link>
      </div>
      <SiteBlocks blocks={copy.blocks} />
    </main>
  );
}
