import { getTourOffers } from "@/lib/offers/public";
import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import InternationalTourismPageClient from "@/components/tourism/InternationalTourismPageClient";
import { SiteBlocks } from "@/components/layout/SiteBlocks";

export const generateMetadata = () => websiteMetadata("international", { title: "Séjours à l’étranger | Land Travel" });

export default async function Page() {
  const [{ pages, brand }, offers] = await Promise.all([readWebsite(), getTourOffers("international")]);
  return <>
    <InternationalTourismPageClient intlPackages={offers} copy={pages.international} agency={{ name: brand.name, whatsapp: brand.whatsapp }} />
    <SiteBlocks blocks={pages.international.blocks} />
  </>;
}
