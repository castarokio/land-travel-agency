"use client";
import Image from "next/image";
import type { WebsiteContent } from "@/lib/site-editor/model";

import { useEffect } from "react";
import Link from "next/link";
import { gsap, ScrollTrigger, shouldReduceMotion } from "@/lib/animation";

function SplitLine({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`split-line ${className}`}>
      <span className="split-line-inner">{text}</span>
    </span>
  );
}

export function Hero({ content }: { content: WebsiteContent['home']['hero'] }) {
  useEffect(() => {
    if (!content.media || shouldReduceMotion()) return;

    const context = gsap.context(() => {
      gsap.to(".hero-video", {
        scale: 1.08,
        ease: "none",
        scrollTrigger: {
          trigger: ".hero-section",
          start: "top top",
          end: "bottom top",
          scrub: true
        }
      });

      ScrollTrigger.refresh();
    });

    return () => context.revert();
  }, [content.media]);

  return (
    <section className="hero-section">
      {content.media && (content.mediaType === "video" ? (
        <video className="hero-video" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" src={content.media} />
      ) : (
        <Image className="hero-video" src={content.media} unoptimized alt="" fill sizes="100vw" priority />
      ))}
      <div className="hero-video-overlay" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-copy">
          {content.eyebrow && <p className="hero-eyebrow">{content.eyebrow}</p>}
          <h1 className="split-heading">
            {content.title.split("\n").map((line, index) => (
              <SplitLine key={index} text={line} className={index === 1 ? "accent-line" : ""} />
            ))}
          </h1>
          {content.description && <p className="hero-lead">{content.description}</p>}
          {content.action.href && <div className="hero-journey-wrap">
            <Link className="hero-journey-button" href={content.action.href}><span>{content.action.label}</span></Link>
          </div>}
        </div>
      </div>
    </section>
  );
}
