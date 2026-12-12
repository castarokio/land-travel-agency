"use client";
import type { SiteIdentity } from "@/lib/site-editor/model";

import { usePathname } from "next/navigation";
import { ClosingSection } from "./ClosingSection";

export function Footer({ brand }: { brand: SiteIdentity }) {
  const pathname = usePathname();

  if (
    pathname?.startsWith("/portal") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/program-finder") ||
    pathname?.startsWith("/tourism/destination") ||
    pathname?.startsWith("/services/tourism/destinations") ||
    pathname?.startsWith("/login") ||
    pathname?.startsWith("/signup")
  ) {
    return null;
  }

  return <ClosingSection brand={brand} />;
}
