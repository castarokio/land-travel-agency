import { getOmraOffers } from "@/lib/offers/public";
import { readWebsite, websiteMetadata } from "@/lib/site-editor/public";
import OmraPageClient from "@/components/omra/OmraPageClient";
import { SiteBlocks } from "@/components/layout/SiteBlocks";

export const generateMetadata = () => websiteMetadata("omra", { title: "Formules Omra et devis | Land Travel" });

export default async function Page() {
  const [{ pages, brand }, offers] = await Promise.all([readWebsite(), getOmraOffers()]);
  return <>
    <OmraPageClient omraPackages={offers} copy={pages.omra} agency={{ name: brand.name, whatsapp: brand.whatsapp }} />
    <SiteBlocks blocks={pages.omra.blocks} />
  </>;
}
