import { studyOfferDefaults } from "@/data/studyOfferDefaults";
import { readWebsite } from "@/lib/site-editor/public";
import { notFound } from "next/navigation";
import { getStudyCountries, getUniversities } from "@/lib/content/public-content";
import { CountryPageLayout } from "@/components/universities/CountryPageLayout";

interface CountryPageProps {
  params: Promise<{ country: string }>;
}

export async function generateStaticParams() {
  const studyCountries = await getStudyCountries();
  return studyCountries.map((country) => ({ country: country.id }));
}

export default async function CountryUniversitiesPage({ params }: CountryPageProps) {
  const { country } = await params;
  const currentCountry = country.toLowerCase();

  const [studyCountries, universities, { studyOffers, brand }] = await Promise.all([getStudyCountries(), getUniversities(), readWebsite()]);
  const countryInfo = studyCountries.find(
    (c) => c.id.toLowerCase() === currentCountry
  );

  const original = studyOfferDefaults[currentCountry];

  if (!countryInfo || !original) {
    notFound();
  }

  const overrides = studyOffers[currentCountry];
  const detail = { ...original, ...overrides };

  const getCountryNameInDB = (id: string) => {
    switch (id) {
      case "france": return "France";
      case "canada": return "Canada";
      case "uk": return "Royaume-Uni";
      case "germany": return "Allemagne";
      case "turkey": return "Turquie";
      case "russia": return "Russie";
      case "malaysia": return "Malaisie";
      default: return "";
    }
  };

  const countryNameInDB = getCountryNameInDB(countryInfo.id);
  const countryUnis = universities.filter(
    (u) => u.country.toLowerCase() === countryNameInDB.toLowerCase()
  );

  const typedCountryInfo = {
    id: countryInfo.id || "",
    name: countryInfo.name || "",
    image: countryInfo.image || "",
    language: countryInfo.language || "",
    averageTuition: countryInfo.averageTuition || "",
    visaSuccessRate: countryInfo.visaSuccessRate || "Élevé",
    availableMajors: countryInfo.availableMajors ?? [],
  };

  return (
    <CountryPageLayout
      countryInfo={typedCountryInfo}
      detail={detail}
      countryUnis={countryUnis}
      agency={{ name: brand.name, whatsapp: brand.whatsapp }}
      accepting={overrides?.accepting !== false}
    />
  );
}


