import Link from "next/link";
import Image from "next/image";
import type { OmraPackage } from "@/types";
import { routes } from "@/constants/routes";

export function OmraPreview({ offers }: { offers: OmraPackage[] }) {
  if (!offers.length) return null;
  return (
    <section className="tourism-section section-space" id="omra-preview" style={{ background: "var(--cream)" }}>
      <div className="container placeholder-grid">
        <div className="placeholder-intro">
          <p className="section-label">Pélerinage Spirituel</p>
          <h2>Découvrez nos formules Omra</h2>
          <p style={{ marginTop: "8px", maxWidth: "480px" }}>
            Un accompagnement complet de bout en bout, avec des vols réguliers, des transferts climatisés et des hébergements de qualité au plus proche des Lieux Saints.
          </p>
        </div>
        {offers.slice(0, 2).map((offer) => (
          <Link key={offer.id} className="placeholder-card media-card scroll-trigger-item" id={"omra-" + offer.id} href={routes.omra + "#offre-" + offer.id}>
            <Image src={offer.image} unoptimized={offer.image.startsWith("http")} width={540} height={360} alt="" />
            <span className="home-pkg-badge">Omra</span>
            <div className="media-card-details"><h3>{offer.name}</h3><p>{offer.priceRange}</p></div>
          </Link>
        ))}
      </div>
    </section>
  );
}
