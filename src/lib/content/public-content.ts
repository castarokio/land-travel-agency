import { cache } from "react";
import { publicOfferClient } from "@/lib/offers/public";
import type { University } from "@/types";
import { readWebsite } from "@/lib/site-editor/public";
import { Prisma } from "@prisma/client";
import {
  CanonicalContent,
  ContentKey,
  canonicalContent,
  contentKeys,
  getStaticContent
} from "@/content/canonical-content";
import { prisma } from "@/lib/db/prisma";

function canUseDatabase() {
  return Boolean(process.env.DATABASE_URL) && process.env.GITHUB_PAGES !== "true";
}

async function readContentEntry<K extends keyof CanonicalContent>(key: K): Promise<CanonicalContent[K]> {
  if (!canUseDatabase()) {
    return getStaticContent(key);
  }

  try {
    const entry = await prisma.contentEntry.findUnique({
      where: { key: key as ContentKey }
    });

    if (!entry?.published) {
      return getStaticContent(key);
    }

    return entry.data as CanonicalContent[K];
  } catch {
    return getStaticContent(key);
  }
}

export async function getPublicContent() {
  const entries = await Promise.all(
    Object.keys(canonicalContent).map(async (key) => [
      key,
      await readContentEntry(key as keyof CanonicalContent)
    ])
  );

  return Object.fromEntries(entries) as CanonicalContent;
}

export async function getSiteConfig() {
  const [fallback, { brand }] = await Promise.all([readContentEntry(contentKeys.siteConfig), readWebsite()]);
  return { ...fallback, name: brand.name, description: brand.tagline, contact: {
    ...fallback.contact, email: brand.email, phone: brand.phone, whatsapp: brand.whatsapp, address: brand.address,
    workingHours: brand.hours, admissionsEmail: brand.admissionsEmail, supportEmail: brand.supportEmail,
    social: { ...fallback.contact.social, facebook: brand.facebook, instagram: brand.instagram, linkedin: brand.linkedin },
  } };
}

export async function getNavigationItems() {
  return readContentEntry(contentKeys.navigation);
}

export async function getTourismDestinations() {
  const [entries, { destinationCopy }] = await Promise.all([readContentEntry(contentKeys.tourismDestinations), readWebsite()]);
  return entries.map((destination) => {
    const changes = destinationCopy[destination.id];
    if (!changes) return destination;
    return { ...destination, ...Object.fromEntries(Object.entries(changes).filter(([, value]) => Boolean(value))) };
  });
}

export async function getDestinationById(id: string) {
  const destinations = await getTourismDestinations();
  return destinations.find((destination) => destination.id === id);
}

export async function getStudyCountries() {
  return readContentEntry(contentKeys.studyCountries);
}

export const getUniversities = cache(async (): Promise<University[]> => {
  const supabase = publicOfferClient();
  if (!supabase) return readContentEntry(contentKeys.universities);
  const { data, error } = await supabase.from("universities")
    .select("id,name,country,city,language,tuition_range,programs,logo_url,cover_url,rank,ranking_label,badge")
    .eq("published", true).order("country").order("name").abortSignal(AbortSignal.timeout(2800));
  if (error?.code === "42703" || error?.code === "PGRST205") return readContentEntry(contentKeys.universities);
  return (data ?? []).map((entry) => ({
    id: entry.id, name: entry.name, country: entry.country, city: entry.city, language: entry.language || "À préciser",
    tuition: entry.tuition_range || "À préciser", programs: entry.programs ?? [], logo: entry.logo_url ?? undefined,
    image: entry.cover_url ?? undefined, ranking: entry.ranking_label || (entry.rank ? "#" + entry.rank : undefined), status: entry.badge || "",
  }));
});

export function toPrismaJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}
