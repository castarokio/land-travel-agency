import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import { SiteBlocks } from "@/components/layout/SiteBlocks";
import { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { getSiteConfig } from "@/lib/content/public-content";
import styles from "./contact.module.css";
import { ContactFormClient } from "./ContactFormClient";

const defaultMetadata: Metadata = {
  title: "Contact | Land Travel Agency",
  description: "Contactez Land Travel pour vos projets d'études, tourisme et Omra.",
};

export const generateMetadata = () => websiteMetadata("contact", defaultMetadata);

export default async function ContactPage() {
  const [{ pages, brand }, siteConfig] = await Promise.all([readWebsite(), getSiteConfig()]);
  const copy = pages.contact;
  const mapEmbedUrl =
    "https://www.openstreetmap.org/export/embed.html?bbox=4.026%2C36.68%2C4.09%2C36.735&layer=mapnik&marker=36.7118%2C4.0459";
  const contactCards = [
    {
      title: "Adresse",
      value: siteConfig.contact.address,
      text: "Agence principale Land Travel à Tizi Ouzou.",
      icon: MapPin,
    },
    {
      title: "Téléphone",
      value: siteConfig.contact.phone,
      href: "tel:" + siteConfig.contact.phone.replace(/[^+\d]/g, ""),
      text: "Appels et suivi administratif pendant les horaires d'ouverture.",
      icon: Phone,
    },
    {
      title: "WhatsApp",
      value: siteConfig.contact.whatsapp,
      href: "https://wa.me/" + siteConfig.contact.whatsapp.replace(/\D/g, ""),
      text: "Réponse rapide pour études, tourisme, Omra et rendez-vous.",
      icon: MessageCircle,
    },
    {
      title: "E-mail",
      value: siteConfig.contact.email,
      href: "mailto:" + siteConfig.contact.email,
      text: "Demandes générales, documents et confirmations de rendez-vous.",
      icon: Mail,
    },
  ];

  return (
    <main className={styles.contactPage}>
      <section className={styles.hero}>
        <div className={styles.copy}>
          <Link className={styles.backHome} href="/">
            <ArrowLeft size={20} />
            <span>Retour à l&apos;accueil</span>
          </Link>
          <h1>{copy.title || "Contactez " + brand.name}</h1>
          <span>
            {copy.description || "Notre agence vous accueille pour les études à l’étranger, le tourisme, l’Omra et le suivi de vos dossiers."}
          </span>
        </div>

        <ContactFormClient agencyName={brand.name} />
      </section>

      <section className={styles.infoSection} aria-label="Informations de l'agence">
        <div className={styles.sectionHeader}>
          <p>Informations agence</p>
          <h2>{brand.name}{brand.address && ", " + brand.address}</h2>
          <span>
            Appelez l’agence, écrivez-nous ou retrouvez nos horaires d’ouverture.
          </span>
        </div>

        <div className={styles.infoGrid}>
          {contactCards.filter(({ value }) => Boolean(value)).map((card) => {
            const Icon = card.icon;

            return (
              <article className={styles.infoCard} key={card.title}>
                <div className={styles.infoIcon}>
                  <Icon size={22} />
                </div>
                <h3>{card.title}</h3>
                {card.href ? <a className={styles.contactLink} href={card.href}>{card.value}</a> : <strong>{card.value}</strong>}
                <p>{card.text}</p>
              </article>
            );
          })}
        </div>

        <div className={styles.agencyPanel}>
          <div className={styles.agencyCopy}>
            <p className={styles.panelEyebrow}>À propos de {brand.name}</p>
            <h2>Une agence de conseil et de voyage basée en Kabylie.</h2>
            <p>
              {brand.name} accompagne les étudiants, familles et pèlerins avec un
              suivi clair : orientation, constitution de dossier, réservation,
              préparation administrative et assistance après validation.
            </p>
            <div className={styles.detailsList}>
              <span><Clock size={17} /> {siteConfig.contact.workingHours}</span>
              <span><Mail size={17} /> {siteConfig.contact.admissionsEmail}</span>
              <span><Mail size={17} /> {siteConfig.contact.supportEmail}</span>
            </div>
            <div className={styles.socials} aria-label="Réseaux sociaux">
              <a href={siteConfig.contact.social.facebook}>Facebook <Facebook size={16} /></a>
              <a href={siteConfig.contact.social.instagram}>Instagram <Instagram size={16} /></a>
              <a href={siteConfig.contact.social.linkedin}>LinkedIn <Linkedin size={16} /></a>
            </div>
          </div>

          <div className={styles.mapCard}>
            <iframe
              title="Localisation Land Travel à Tizi Ouzou"
              src={mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
            <div className={styles.mapFallback}>
              <MapPin size={20} />
              <span>{brand.address}</span>
            </div>
          </div>
        </div>
      </section>
      <SiteBlocks blocks={copy.blocks} />
    </main>
  );
}


