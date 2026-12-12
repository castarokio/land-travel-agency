import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, Linkedin } from "lucide-react";
import { siteConfig } from "@/data/site";
import type { SiteIdentity } from "@/lib/site-editor/model";
import styles from "./ClosingSection.module.css";

const services = [
  { label: "Circuits et séjours", href: "/services/tourism" },
  { label: "Études à l’étranger", href: "/services/study-abroad" },
  { label: "Assistance visa", href: "/services" },
  { label: "Réservation de vols", href: "/contact" },
];

const destinations = [
  { label: "Turquie", href: "/universities/turkey" },
  { label: "Dubai", href: "/services/tourism/international" },
  { label: "Malaisie", href: "/universities/malaysia" },
  { label: "France", href: "/universities/france" },
];

const legalLinks = [
  { label: "Conditions générales", href: "/terms" },
  { label: "Confidentialité", href: "/privacy" },
  { label: "Nos offres", href: "/offers" },
  { label: "Contact", href: "/contact" },
  { label: "FAQ", href: "/faq" },
];

export function ClosingSection({ brand = { ...siteConfig.contact, ...siteConfig.contact.social, name: siteConfig.name, logo: "/assets/landtravel-logo.png" } }: { brand?: Pick<SiteIdentity, "email" | "name" | "logo" | "instagram" | "linkedin" | "facebook"> } = {}) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.closingSection} aria-labelledby="closing-section-title">
      <div className={styles.content}>
        <div className={styles.directory}>
          <nav aria-label="Services en pied de page">
            <span className={styles.columnLabel}>Services</span>
            <div className={styles.directoryList}>
              {services.map((item) => (
                <Link className={styles.directoryLink} href={item.href} key={item.label}>
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>

          <nav aria-label="Destinations en pied de page">
            <span className={styles.columnLabel}>Destinations</span>
            <div className={styles.directoryList}>
              {destinations.map((item) => (
                <Link className={styles.directoryLink} href={item.href} key={item.label}>
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>

          <div className={styles.contactColumn}>
            <span className={styles.columnLabel}>Contact</span>
            <a className={styles.emailLink} href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
            <Link className={styles.showreel} href="/about" aria-label="Découvrir l’agence">
              <Image src="/assets/hero-study-consultation.webp" alt="" fill sizes="240px" />
              <span>Découvrir l’agence</span>
            </Link>
          </div>
        </div>

        <div className={styles.utilityRow}>
          <nav className={styles.legalNav} aria-label="Liens utiles">
            {legalLinks.map((item) => (
              <Link className={styles.legalLink} href={item.href} key={item.label}>
                {item.label}
              </Link>
            ))}
          </nav>

        </div>
      </div>

      <div className={styles.wordmarkWrap}>
        <div className={styles.wordmarkLockup}>
          <Image
            src={brand.logo || "/assets/landtravel-logo.png"}
            unoptimized={Boolean(brand.logo && brand.logo !== "/assets/landtravel-logo.png")}
            alt=""
            width={1254}
            height={1254}
            className={styles.wordmarkLogo}
            sizes="clamp(54px,9vw,150px)"
          />
          <h2
            id="closing-section-title"
            className={`${styles.wordmark} text-[clamp(62px,12vw,170px)] font-bold leading-[0.8] tracking-[-0.07em]`}
          >
            {brand.name.toLocaleUpperCase('fr')}
          </h2>
        </div>
      </div>

      <div className={styles.ctaRail}>
        <Image src="/assets/airport.webp" alt="" fill sizes="100vw" />
        <div className={styles.socials} aria-label="Social links">
          <a
            className={styles.socialLink}
            href={brand.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <Instagram size={18} strokeWidth={2.4} />
          </a>
          <a
            className={styles.socialLink}
            href={brand.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <Linkedin size={17} strokeWidth={2.4} />
          </a>
          <a
            className={styles.socialLink}
            href={brand.facebook}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <Facebook size={17} strokeWidth={2.4} />
          </a>
        </div>
        <Link className={styles.ctaRailLink} href="/services/tourism/international" aria-label="Find your next destination">
          <span className={styles.ctaText}>Find your next destination</span>
        </Link>
        <span className={styles.copyright}>© {currentYear} {brand.name}.</span>
      </div>
    </footer>
  );
}
