"use client";
import type { SiteIdentity, WebsiteContent } from "@/lib/site-editor/model";

import { usePathname } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { RouteBreadcrumb } from "@/components/layout/RouteBreadcrumb";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { SiteInteractions } from "@/components/layout/SiteInteractions";

export function ConditionalLayoutWrapper({ children, brand, navigation }: { children: React.ReactNode; brand: SiteIdentity; navigation: WebsiteContent["navigation"] }) {
  const pathname = usePathname();
  const isDashboardOrAdmin = pathname.startsWith("/admin") || pathname.startsWith("/portal") || pathname.startsWith("/login") || pathname.startsWith("/signup");

  if (isDashboardOrAdmin) {
    return (
      <div className="land-workspace">
        {children}
        <SiteInteractions whatsapp={brand.whatsapp} />
      </div>
    );
  }

  return (
    <div className="land-public">
      <ScrollToTop />
      <Header brand={brand} navigation={navigation} />
      <RouteBreadcrumb />
      <main>{children}</main>
      <Footer brand={brand} />
      <SiteInteractions whatsapp={brand.whatsapp} />
    </div>
  );
}
