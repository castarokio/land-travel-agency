import { localPackages } from "@/data/localPackages";
import { internationalPackages } from "@/data/internationalPackages";
import { omraPackages } from "@/data/omraPackages";
import type { Package } from "@/types";
import type { OfferSeed } from "./model";

const localPhotos: Record<string, string> = {
  "desert-sunset": "/assets/tourism-djanet-cover.webp",
  "casbah-culture": "/assets/tourism-casbah.webp",
  "coastal-resort": "/assets/tourism-oran.webp",
  "mountain-hike": "/assets/tourism-djurdjura.webp",
};

function tourSeed(item: Package, type: "local" | "international", index: number): OfferSeed {
  return {
    id: item.id, type, title: item.title, description: item.description, duration: item.duration,
    image_url: (type === "local" && localPhotos[item.id]) || encodeURI(item.image), price_label: item.price,
    category: item.category, base_price: null, highlights: item.details, inclusions: item.inclusions ?? [],
    hotel_makkah: null, hotel_madinah: null, status: "published", display_order: (index + 1) * 10,
  };
}

export const offerSeed: OfferSeed[] = [
  ...localPackages.map((item, index) => tourSeed(item, "local", index)),
  ...internationalPackages.map((item, index) => tourSeed(item, "international", index)),
  ...omraPackages.map((item, index): OfferSeed => ({
    id: item.id, type: "omra", title: item.name, description: null, duration: item.duration,
    image_url: encodeURI(item.image), price_label: item.priceRange, category: null, base_price: null,
    highlights: [], inclusions: item.features, hotel_makkah: item.hotelMakkah, hotel_madinah: item.hotelMadinah,
    status: "published", display_order: (index + 1) * 10,
  })),
];
