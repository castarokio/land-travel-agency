import { getTourOffers } from "@/lib/offers/public";
import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import LocalTourismPageClient from "@/components/tourism/LocalTourismPageClient";
import { SiteBlocks } from "@/components/layout/SiteBlocks";

export const generateMetadata = () => websiteMetadata("local", { title: "Circuits en Algérie | Land Travel" });

export default async function Page() {
  const [{ pages, brand }, offers] = await Promise.all([readWebsite(), getTourOffers("local")]);
  return <>
    <LocalTourismPageClient localTours={offers} copy={pages.local} agency={{ name: brand.name, whatsapp: brand.whatsapp }} />
    <SiteBlocks blocks={pages.local.blocks} />
  </>;
}
