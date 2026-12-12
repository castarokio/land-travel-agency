import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import type { OmraPackage, Package } from "@/types";
import { defaultOfferImages, offerAvailability, offerPrice, offerRecord, type OfferSeed } from "./model";
import { offerSeed } from "./seed";

export function publicOfferClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || process.env.GITHUB_PAGES === "true") return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export const readPublishedOffers = cache(async (): Promise<OfferSeed[]> => {
  const supabase = publicOfferClient();
  if (!supabase) return offerSeed;
  const { data, error } = await supabase.from("travel_packages").select("*").eq("status", "published")
    .order("display_order").order("id").abortSignal(AbortSignal.timeout(3500));
  if (error) {
    // Support installations that still use the original schema. A temporary
    // outage must not bring retired offers back onto the public site.
    if (error.code === "42703" || error.code === "PGRST205") return offerSeed;
    return [];
  }
  return (data ?? []).flatMap((row) => {
    const result = offerRecord.safeParse(row);
    return result.success ? [result.data] : [];
  });
});

export async function getTourOffers(type: "local" | "international"): Promise<Package[]> {
  return (await readPublishedOffers()).filter((offer) => offer.type === type).map((offer) => ({
    id: offer.id, title: offer.title, acceptingInquiries: offerAvailability(offer) === "open", image: offer.image_url || defaultOfferImages[type],
    price: offerPrice(offer), duration: offer.duration || "Durée sur demande",
    category: offer.category || (type === "local" ? "Local" : "International"),
    description: offer.description || "", details: offer.highlights ?? [], inclusions: offer.inclusions ?? [],
  }));
}

export async function getOmraOffers({ featuredFirst = false } = {}): Promise<OmraPackage[]> {
  const offers = (await readPublishedOffers()).filter((offer) => offer.type === "omra");
  if (featuredFirst) offers.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  return offers.map((offer) => ({
    id: offer.id, name: offer.title, acceptingInquiries: offerAvailability(offer) === "open", priceRange: offerPrice(offer), duration: offer.duration || "Durée sur demande",
    image: offer.image_url || defaultOfferImages.omra, description: offer.description || undefined,
    hotelMakkah: offer.hotel_makkah || "Sur demande", hotelMadinah: offer.hotel_madinah || "Sur demande",
    features: [...new Set([...(offer.highlights ?? []), ...(offer.inclusions ?? [])])],
  }));
}
