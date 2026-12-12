import { draftMode } from "next/headers";
import { getAgencySession } from "@/lib/admin/access";
import { cache } from "react";
import type { Metadata } from "next";
import { publicOfferClient } from "@/lib/offers/public";
import { decodeWebsite, defaultWebsite, type EditablePage } from "./model";

export const readWebsiteView = cache(async () => {
  const publicClient = publicOfferClient();
  if (!publicClient) return { content: defaultWebsite, preview: false };
  if ((await draftMode()).isEnabled) {
    const { supabase, isAdmin } = await getAgencySession();
    if (isAdmin) {
      const { data: draft } = await supabase.from("website_content").select("content").eq("id", "draft").maybeSingle();
      if (draft) return { content: decodeWebsite(draft.content), preview: true };
    }
  }
  const { data } = await publicClient.from("website_content").select("content").eq("id", "published")
    .abortSignal(AbortSignal.timeout(2500)).maybeSingle();
  return { content: decodeWebsite(data?.content), preview: false };
});

export async function readWebsite() {
  return (await readWebsiteView()).content;
}

export async function websiteMetadata(key: EditablePage, defaults: Metadata): Promise<Metadata> {
  const { pages } = await readWebsite();
  const page = pages[key];
  return { ...defaults, title: page.seoTitle || defaults.title, description: page.seoDescription || defaults.description };
}
