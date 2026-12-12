import { SiteBlocks } from "@/components/layout/SiteBlocks";
import { Fragment } from "react";
import { readWebsite } from "@/lib/site-editor/public";
import { Metadata } from "next";
import { MotionPageShell } from "@/components/ui/MotionPageShell";
import styles from "./HomePage.module.css";
import { Hero } from "@/components/home/Hero";
import { ServiceSelector } from "@/components/home/ServiceSelector";
import { Proof } from "@/components/home/Proof";
import { StudyAbroadPreview } from "@/components/home/StudyAbroadPreview";
import { TourismPreview } from "@/components/home/TourismPreview";
import { getOmraOffers } from "@/lib/offers/public";
import { OmraPreview } from "@/components/home/OmraPreview";
import { HowItWorks } from "@/components/home/HowItWorks";
import { WhyChooseAgency } from "@/components/home/WhyChooseAgency";
import { Testimonials } from "@/components/home/Testimonials";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { FinalCTA } from "@/components/ui/FinalCTA";
import { routes } from "@/constants/routes";

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await readWebsite();
  return { title: brand.name + " | Études à l’étranger, tourisme et Omra", description: brand.tagline };
}

export default async function HomePage() {
  const [{ home, faqs, brand }, offers] = await Promise.all([readWebsite(), getOmraOffers({ featuredFirst: true })]);
  const content = {
    paths: <ServiceSelector />, proof: <Proof />, study: <StudyAbroadPreview />, tourism: <TourismPreview />,
    omra: <OmraPreview offers={offers} />, process: <HowItWorks />, agency: <WhyChooseAgency />,
    testimonials: <Testimonials />, faq: faqs.home.length > 0 ? <HomeFAQ items={faqs.home} /> : null,
    contact: <FinalCTA title={home.closingTitle} description={home.closingText}
      primaryLabel={home.closingAction.label} primaryHref={home.closingAction.href}
      secondaryLabel={"Découvrir " + brand.name} secondaryHref={routes.about} />,
  };
  return (
    <MotionPageShell className={styles.home}>
      <Hero content={home.hero} />
      {home.layout.filter(({ visible }) => visible).map(({ id }) => <Fragment key={id}>{id === "contact" && <SiteBlocks blocks={home.blocks} />}{content[id]}</Fragment>)}
      {!home.layout.some(({ id, visible }) => id === "contact" && visible) && <SiteBlocks blocks={home.blocks} />}
    </MotionPageShell>
  );
}
