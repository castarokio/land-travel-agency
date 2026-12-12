import { readWebsite, readWebsiteView } from "@/lib/site-editor/public";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ConditionalLayoutWrapper } from "@/components/layout/ConditionalLayoutWrapper";
import "./globals.css";
import "./styles/brand.css";
import "./styles/travel-pages.css";
import "./styles/tourism-destinations.css";
import "./styles/destination-detail.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export async function generateMetadata(): Promise<Metadata> {
  const { brand } = await readWebsite();
  return { title: brand.name, description: brand.tagline, icons: { icon: brand.logo || "/icon.png" } };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { content: { brand, navigation }, preview } = await readWebsiteView();
  return (
    <html lang="fr" className={cn("font-sans", geist.variable)}>
      <body className="font-sans antialiased">
        {preview && (
          <form className="site-draft-banner" action="/api/admin/website/preview" method="post">
            <span>Aperçu du brouillon enregistré</span><button type="submit">Quitter l’aperçu</button>
          </form>
        )}
        <ConditionalLayoutWrapper brand={brand} navigation={navigation}>
          {children}
        </ConditionalLayoutWrapper>
      </body>
    </html>
  );
}
