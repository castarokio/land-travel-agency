import Image from "next/image";
import { ArrowDown, ArrowUpRight, Check, ChevronDown, Clock3 } from "lucide-react";
import type { Package } from "@/types";
import styles from "@/app/tourism/TourismPage.module.css";

interface CatalogHeroProps {
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  action: string;
  offersId: string;
  quoteId: string;
}

export function CatalogHero({ title, description, image, imageAlt, action, offersId, quoteId }: CatalogHeroProps) {
  return (
    <section className={styles.catalogHero} aria-labelledby="catalog-title">
      <div className={styles.catalogHeroCopy}>
        <h1 id="catalog-title">{title}</h1>
        <p>{description}</p>
        <div className={styles.catalogActions}>
          <a className={styles.catalogButton} href={"#" + offersId}>
            {action} <ArrowDown size={17} aria-hidden="true" />
          </a>
          <a className={styles.catalogLink} href={"#" + quoteId}>
            Demander un devis <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className={styles.catalogHeroPhoto}>
        <Image src={image} alt={imageAlt} fill priority sizes="(max-width: 800px) 100vw, 54vw" />
      </div>
    </section>
  );
}

interface CatalogOfferProps {
  offer: Package;
  image?: string;
  category?: string;
  quoteId: string;
  onSelect: () => void;
}

export function CatalogOffer({ offer, image = offer.image, category, quoteId, onSelect }: CatalogOfferProps) {
  return (
    <article id={"offre-" + offer.id} className={styles.catalogOffer}>
      <div className={styles.offerPhoto}>
        <Image src={image} unoptimized={image.startsWith("http")} alt="" fill sizes="(max-width: 620px) 92vw, (max-width: 1050px) 46vw, 40vw" />
      </div>
      <div className={styles.offerBody}>
        <div className={styles.offerMeta}>
          {category && <span>{category}</span>}
          <span><Clock3 size={16} aria-hidden="true" /> {offer.duration}</span>
        </div>
        <h3>{offer.title}</h3>
        {offer.description && <p>{offer.description}</p>}
        {(offer.details.length > 0 || Boolean(offer.inclusions?.length)) && <details className={styles.offerDetails}>
          <summary>Programme et prestations <ChevronDown size={17} aria-hidden="true" /></summary>
          <ul>
            {offer.details.map((detail) => (
              <li key={detail}><Check size={16} aria-hidden="true" /> <span>{detail}</span></li>
            ))}
          </ul>
          {offer.inclusions && offer.inclusions.length > 0 && (
            <>
              <h4>Compris dans le tarif</h4>
              <ul>
                {offer.inclusions.map((inclusion) => (
                  <li key={inclusion}><Check size={16} aria-hidden="true" /> <span>{inclusion}</span></li>
                ))}
              </ul>
            </>
          )}
        </details>}
        <div className={styles.offerFooter}>
          <strong>{offer.price}</strong>
          {offer.acceptingInquiries !== false ? <button className={styles.catalogButton} type="button" onClick={onSelect}
            aria-label={"Demander un devis pour " + offer.title} aria-controls={quoteId}>
            Demander un devis <ArrowUpRight size={17} aria-hidden="true" />
          </button> : <span>Demandes fermées</span>}
          <a href={"/offers/" + encodeURIComponent(offer.id)}>Fiche de l’offre</a>
        </div>
      </div>
    </article>
  );
}
