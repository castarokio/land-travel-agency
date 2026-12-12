"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap } from "@/lib/animation";

export function AboutMotion({ children, className }: { children: ReactNode; className: string }) {
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;

    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-about-intro]", {
        y: 13,
        stagger: 0.08,
        duration: 0.55,
        ease: "power2.out",
        clearProps: "transform",
      });

      gsap.from("[data-about-tile] img", {
        scale: 1.13,
        stagger: 0.09,
        duration: 0.9,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: { trigger: "[data-about-mosaic]", start: "top 89%", once: true },
      });
    }, page);

    media.add("(min-width: 841px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-about-tile]:nth-child(2)", { y: 10 }, {
        y: -10,
        ease: "none",
        scrollTrigger: { trigger: "[data-about-mosaic]", start: "top bottom", end: "bottom top", scrub: 0.5 },
      });
    }, page);

    return () => media.revert();
  }, []);

  return <main ref={pageRef} className={className}>{children}</main>;
}
