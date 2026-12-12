import { z } from "zod";
import { siteConfig } from "@/data/site";
import { navItems } from "@/data/navigation";
import { contactFaqs, homeFaqs, omraFaqs, studyFaqs, tourismFaqs } from "@/data/faqs";

export const pageLabels = {
  about: "À propos", services: "Services", study: "Études à l’étranger", tourism: "Tourisme",
  local: "Circuits en Algérie", international: "Voyages internationaux", omra: "Omra",
  offers: "Offres", universities: "Universités", contact: "Contact", faq: "FAQ",
} as const;
export const pagePaths: Record<keyof typeof pageLabels, string> = {
  about: "/about", services: "/services", study: "/services/study-abroad", tourism: "/services/tourism",
  local: "/services/tourism/local", international: "/services/tourism/international", omra: "/services/omra",
  offers: "/offers", universities: "/universities", contact: "/contact", faq: "/faq",
};
export const homeSections = {
  paths: "Services", proof: "Universités partenaires", study: "Études à l’étranger", tourism: "Tourisme",
  omra: "Offres Omra", process: "Accompagnement", agency: "Pourquoi choisir l’agence",
  testimonials: "Témoignages", faq: "FAQ", contact: "Appel à l’action",
} as const;
export const faqGroups = { home: "L’agence", study: "Études", tourism: "Tourisme", omra: "Omra", contact: "Contact" } as const;

const text = (max: number) => z.string().trim().max(max);
const required = (max: number) => text(max).min(1);
const safeUrl = (value: string) => {
  if (!value) return true;
  if (/\s|\\/.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return !url.username && !url.password && (url.protocol === "https:" ||
      (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)));
  } catch {
    return false;
  }
};
const url = text(1000).refine(safeUrl, "Lien invalide. Utilisez un lien HTTPS ou un chemin du site.");
const action = z.object({ label: text(80), href: url }).refine((value) => Boolean(value.label) === Boolean(value.href), {
  message: "Un bouton doit avoir un libellé et un lien.",
});
const hero = z.object({
  eyebrow: text(100), title: required(220), description: text(650), media: url,
  mediaType: z.enum(["video", "image"]), action,
});
const blockList = z.array(z.object({ id: z.uuid(), title: required(160), text: text(4000), image: url, action })).max(12)
  .refine((blocks) => new Set(blocks.map(({ id }) => id)).size === blocks.length, "Chaque bloc doit avoir un identifiant unique.");
const page = z.object({
  title: text(180), description: text(1200), seoTitle: text(75), seoDescription: text(190),
  blocks: blockList,
});
const question = z.object({ question: required(200), answer: required(2500) });
const navLink = z.object({ label: required(60), href: url.refine(Boolean, "Indiquez un lien.") });
const homeSection = z.enum(["paths", "proof", "study", "tourism", "omra", "process", "agency", "testimonials", "faq", "contact"]);
const navigationItems = z.array(navLink.extend({ children: z.array(navLink).max(8).optional() })).max(12);
const phone = text(45).refine((value) => !value || value.replace(/\D/g, "").length >= 8, "Indiquez un numéro valide ou laissez le champ vide.");

export const studyOfferFields = {
  serviceTitle: "Titre", serviceSubtitle: "Sous-titre", serviceName: "Nom court", category: "Catégorie", status: "Libellé de disponibilité",
  level: "Niveau", agencyFee: "Tarif d’accompagnement", originalFee: "Prix de référence", discountBadge: "Badge affiché",
  duration: "Durée", format: "Format", openingDate: "Ouverture", startDate: "Démarrage", deadline: "Date limite",
  serviceLanguage: "Langue", location: "Lieu", admissionType: "Type d’admission", schoolStart: "Rentrée",
  reqLevel: "Niveau requis", popularSpecs: "Spécialités", description: "Description",
  aboutText: "À propos", audienceText: "Public concerné", whyService: "Accompagnement",
  fraisText: "Détail des frais", afterPayment: "Étapes suivantes", processingDelay: "Délai de traitement",
  importantNotes: "Informations importantes", documentIntro: "Introduction aux documents", refundPolicy: "Conditions de remboursement",
  supportText: "Support et suivi",
} as const;
const studyTextFields = Object.fromEntries(Object.keys(studyOfferFields).map((key) => [key, text(4000).optional()])) as
  Record<keyof typeof studyOfferFields, z.ZodOptional<z.ZodString>>;
const studyOfferSchema = z.object({
  ...studyTextFields,
  accepting: z.boolean().optional(),
  servicesInclus: z.array(required(400)).max(25).optional(),
  conditions: z.array(required(400)).max(25).optional(),
  documents: z.array(z.object({ name: required(180), type: z.enum(["Obligatoire", "Facultatif"]), desc: text(700).optional() })).max(25).optional(),
  faqs: z.array(question).max(25).optional(),
});
export const websiteContentSchema = z.object({
  brand: z.object({
    name: required(80), logo: url, tagline: text(180), email: z.email().max(254), phone, whatsapp: phone,
    address: text(250), hours: text(120), admissionsEmail: z.union([z.email(), z.literal("")]),
    supportEmail: z.union([z.email(), z.literal("")]),
    instagram: url, facebook: url, linkedin: url,
  }),
  navigation: z.object({
    desktop: navigationItems, mobile: navigationItems,
    button: action,
  }),
  home: z.object({
    hero, layout: z.array(z.object({ id: homeSection, visible: z.boolean() })).length(homeSection.options.length)
      .refine((sections) => new Set(sections.map(({ id }) => id)).size === homeSection.options.length, "La liste des sections d’accueil est incomplète."),
    blocks: blockList.default([]),
    closingTitle: required(180), closingText: text(450), closingAction: action,
  }),
  pages: z.record(z.enum(["about", "services", "study", "tourism", "local", "international", "omra", "offers", "universities", "contact", "faq"]), page),
  faqs: z.record(z.enum(["home", "study", "tourism", "omra", "contact"]), z.array(question).max(30)),
  studyOffers: z.record(z.string().regex(/^[a-z0-9-]{1,100}$/), studyOfferSchema).default({}),
  destinationCopy: z.record(z.string().regex(/^[a-z0-9-]{1,100}$/), z.object({
    name: text(120), shortDesc: text(400), intro: text(2500), duration: text(100), price: text(140),
  })).refine((entries) => Object.keys(entries).length <= 80),
});

export type WebsiteContent = z.infer<typeof websiteContentSchema>;
export type EditablePage = keyof WebsiteContent["pages"];
export type WebsiteBlock = WebsiteContent["pages"][EditablePage]["blocks"][number];
export type SiteIdentity = WebsiteContent["brand"];
export type ContentStage = "draft" | "published";

export const baseMobileNav = [
  { label: "Accueil", href: "/" }, { label: "Étudier à l'étranger", href: "/services/study-abroad" },
  { label: "Langues", href: "/services" }, { label: "Cours", href: "/universities" }, { label: "Événements", href: "/contact" },
];

const contact = siteConfig.contact;
const blankPage = { title: "", description: "", seoTitle: "", seoDescription: "", blocks: [] };
export const defaultWebsite: WebsiteContent = {
  brand: {
    name: siteConfig.name, logo: "/assets/landtravel-logo.png", tagline: siteConfig.description,
    email: contact.email, phone: contact.phone, whatsapp: contact.whatsapp, address: contact.address, hours: contact.workingHours,
    admissionsEmail: contact.admissionsEmail, supportEmail: contact.supportEmail,
    instagram: contact.social.instagram, facebook: contact.social.facebook, linkedin: contact.social.linkedin,
  },
  navigation: {
    desktop: navItems, mobile: baseMobileNav, button: { label: "Start your journey", href: "/signup" },
  },
  home: {
    hero: {
      eyebrow: "Agence Land Travel", title: "Voyages, Omra\net études\norganisés de\nA à Z",
      description: "Nous préparons votre dossier, vos réservations et votre départ avec un conseiller qui suit chaque étape jusqu'au voyage.",
      media: "/assets/hero-jet-takeoff.mp4", mediaType: "video",
      action: { label: "Parler à un conseiller", href: "/contact" },
    },
    layout: homeSection.options.map((id) => ({ id, visible: true })),
    blocks: [],
    closingTitle: "Quel projet souhaitez-vous préparer ?",
    closingText: "Parlez à un conseiller pour préparer votre candidature, comparer des circuits ou choisir votre formule Omra.",
    closingAction: { label: "Contacter l’agence", href: "/contact" },
  },
  pages: { about: blankPage, services: blankPage, study: blankPage, tourism: blankPage, local: blankPage,
    international: blankPage, omra: blankPage, offers: blankPage, universities: blankPage, contact: blankPage, faq: blankPage },
  faqs: { home: homeFaqs, study: studyFaqs, tourism: tourismFaqs, omra: omraFaqs, contact: contactFaqs },
  studyOffers: {},
  destinationCopy: {},
};

export function decodeWebsite(value: unknown): WebsiteContent {
  const parsed = websiteContentSchema.safeParse(value);
  return parsed.success ? parsed.data : defaultWebsite;
}
