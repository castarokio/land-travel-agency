import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { defaultEditorial, defaultOfferImages, offerAvailability, offerPrice, offerTypeLabels } from "@/lib/offers/model";
import { readPublishedOffers } from "@/lib/offers/public";
import { OfferRequestForm } from "@/components/offers/OfferRequestForm";
import styles from "../../legal-pages.module.css";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  if (process.env.GITHUB_PAGES !== "true") return [];
  return (await readPublishedOffers()).map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const offer = (await readPublishedOffers()).find((value) => value.id === id);
  return offer ? { title: offer.title, description: offer.description?.slice(0, 160) || undefined } : {};
}

export default async function OfferPage({ params }: Props) {
  const { id } = await params;
  const offer = (await readPublishedOffers()).find((value) => value.id === id);
  if (!offer) notFound();
  const detail = offer.editorial ?? defaultEditorial;
  const availability = offerAvailability(offer);
  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <Link href="/offers" className={styles.action}><ArrowLeft size={17} aria-hidden="true" /> Toutes les offres</Link>
        <div className={styles.grid}>
          <header className={styles.panel}>
            <p className={styles.eyebrow}>{offerTypeLabels[offer.type]}{detail.destination && (" · " + detail.destination)}</p>
            <h1 className={styles.title}>{offer.title}</h1>
            {detail.subtitle && <p className={styles.intro}>{detail.subtitle}</p>}
            <p>{offer.duration}{offer.duration && " · "}<strong>{offerPrice(offer)}</strong></p>
            {offer.description && <p style={{ whiteSpace: "pre-line" }}>{offer.description}</p>}
            {availability === "open" ? <a href="#devis" className={styles.action}>Demander un devis</a> :
              <p role="status">{availability === "upcoming" ? "Les demandes ouvriront prochainement." : "Les demandes sont fermées pour cette offre."}</p>}
          </header>
          <div className={styles.offer}>
            <div className={styles.offerPhoto}><Image unoptimized src={offer.image_url || defaultOfferImages[offer.type]} fill alt="" sizes="(max-width: 680px) 94vw, 45vw" /></div>
          </div>
        </div>
        <div className={styles.document}>
          {offer.type === "omra" && (offer.hotel_makkah || offer.hotel_madinah) && <section className={styles.panel}>
            <h2>Hébergements</h2>{offer.hotel_makkah && <p>La Mecque · {offer.hotel_makkah}</p>}{offer.hotel_madinah && <p>Médine · {offer.hotel_madinah}</p>}
          </section>}
          {([["Programme", offer.highlights], ["Prestations incluses", offer.inclusions], ["Pièces à préparer", detail.document_list]] as const)
            .map(([title, items]) => items?.length ? <section key={title} className={styles.panel}>
              <h2>{title}</h2><ul className={styles.list}>{items.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </section> : null)}
          {detail.gallery.length > 0 && <section className={styles.panel}>
            <h2>Galerie</h2><div className={styles.grid}>{detail.gallery.map((image, index) => <div key={index} className={styles.offerPhoto}>
              <Image unoptimized src={image} fill alt="" sizes="(max-width: 680px) 94vw, 44vw" /></div>)}</div>
          </section>}
          {detail.faq.length > 0 && <section className={styles.panel}>
            <h2>Questions fréquentes</h2>{detail.faq.map(({ question, answer }, index) => <details className={styles.question} key={index}>
              <summary>{question}<ChevronDown size={17} aria-hidden="true" /></summary><p>{answer}</p>
            </details>)}
          </section>}
          {availability === "open" && <section id="devis" className={styles.panel} aria-labelledby="quote-title">
            <h2 id="quote-title">Votre demande de devis</h2><OfferRequestForm id={offer.id} type={offer.type} />
          </section>}
        </div>
      </div>
    </main>
  );
}
