import { z } from "zod";

export const offerTypes = ["local", "international", "omra"] as const;
export const offerTypeLabels = { local: "Tourisme local", international: "Tourisme international", omra: "Omra" };
export const offerStatuses = ["draft", "published", "archived"] as const;
export const offerStatusLabels = { draft: "Brouillon", published: "Publiée", archived: "Archivée" };

export const offerId = z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
export const existingOfferId = z.string().min(1).max(100);
const nullableText = (max: number) => z.string().trim().max(max).nullable();
export const offerEditorialSchema = z.object({
  destination: nullableText(160).default(null),
  subtitle: nullableText(200).default(null),
  document_list: z.array(z.string().trim().min(1).max(350)).max(20).default([]),
  faq: z.array(z.object({ question: z.string().trim().min(1).max(240), answer: z.string().trim().min(1).max(1500) })).max(15).default([]),
  gallery: z.array(z.string().trim().min(1).max(1000).refine(safeImage)).max(12).default([]),
});
export const defaultEditorial = offerEditorialSchema.parse({});

export const offerFields = z.object({
  title: z.string().trim().min(1, "Le titre est obligatoire.").max(255),
  type: z.enum(offerTypes),
  status: z.enum(offerStatuses),
  description: nullableText(4000),
  duration: nullableText(100),
  base_price: z.number().min(0).max(99999999.99).multipleOf(0.01).nullable(),
  price_label: nullableText(160),
  image_url: nullableText(1000).refine(safeImage, "Entrez une URL HTTPS ou un chemin /assets/…"),
  category: nullableText(80),
  highlights: z.array(z.string().trim().min(1).max(350)).max(30).nullable(),
  inclusions: z.array(z.string().trim().min(1).max(350)).max(30).nullable(),
  hotel_makkah: nullableText(255),
  hotel_madinah: nullableText(255),
  display_order: z.number().int().min(0).max(9999),
  bookable: z.boolean().optional(),
  featured: z.boolean().optional(),
  opens_on: z.iso.date().nullable().optional(),
  closes_on: z.iso.date().nullable().optional(),
  editorial: offerEditorialSchema.optional(),
});
export const offerRecord = offerFields.extend({ id: z.string(), revision: z.uuid() });
export function validBookingWindow(fields: { opens_on?: string | null; closes_on?: string | null }) {
  return !fields.opens_on || !fields.closes_on || fields.opens_on <= fields.closes_on;
}

export type OfferFields = z.infer<typeof offerFields>;
export type Offer = z.infer<typeof offerRecord>;
export type OfferType = Offer["type"];
export type OfferSeed = OfferFields & { id: string };

export function safeImage(value: string | null) {
  if (!value) return true;
  if (/\s|\\/.test(value)) return false;
  try {
    if (value.startsWith("/assets/")) return new URL(value, "https://catalog.invalid").pathname.startsWith("/assets/");
    const url = new URL(value);
    return !url.username && !url.password && (
      url.protocol === "https:" ||
      (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))
    );
  } catch {
    return false;
  }
}

export function offerPrice(offer: Pick<OfferFields, "price_label" | "base_price">) {
  if (offer.price_label) return offer.price_label;
  return offer.base_price == null ? "Sur devis" : new Intl.NumberFormat("fr-DZ", {
    style: "currency", currency: "DZD", maximumFractionDigits: 2, minimumFractionDigits: 0,
  }).format(offer.base_price);
}

export const defaultOfferImages = {
  local: "/assets/tourism-djanet-cover.webp", international: "/assets/intl-maldives-resort.webp", omra: "/assets/omra-kaaba-cover.webp",
};

const algeriaDate = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Africa/Algiers" });

export function offerAvailability(offer: Pick<OfferFields, "status" | "bookable" | "opens_on" | "closes_on">, now = new Date()) {
  if (offer.status !== "published") return offer.status;
  if (offer.bookable === false) return "closed";
  const parts = Object.fromEntries(algeriaDate.formatToParts(now).map(({ type, value }) => [type, value]));
  const today = `${parts.year}-${parts.month}-${parts.day}`;
  if (offer.opens_on && today < offer.opens_on) return "upcoming";
  if (offer.closes_on && today > offer.closes_on) return "closed";
  return "open";
}
