import { createFileRoute } from "@tanstack/react-router";
import { siteUrl, SOCIAL_PROFILES, DIRECTORY_PROFILES } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { WhatIsCtmFaq, whatIsCtmFaqSchema } from "@/components/WhatIsCtmFaq";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Nav } from "@/components/Nav";
import { currentMarket } from "@/lib/market";
import { ScrollLineV } from "@/components/ScrollLineV";
import { Hero } from "@/components/Hero";
import { Statement } from "@/components/Statement";
import { Stats } from "@/components/Stats";
import { HorizontalScroll } from "@/components/HorizontalScroll";

import { WhoSection, GlobalCTA, Footer, VideoShowcase } from "@/components/Sections";
import {
  LogoStrip,
  ValueProps,
  Comparison,
  SavingsCalculator,
  PricingTeaser,
} from "@/components/MarketingSections";

gsap.registerPlugin(ScrollTrigger);

const homeSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://ozonextravel.com/#organization",
      name: "Ozonex",
      alternateName: "Ozonex Travel",
      url: "https://ozonextravel.com/",
      description:
        "Corporate travel management platform for booking, approvals, travel policy, expenses and reporting.",
      parentOrganization: { "@type": "Organization", name: "Ozone Tourism and Travel" },
      areaServed: ["IN", "AE"],
      sameAs: [...SOCIAL_PROFILES, ...DIRECTORY_PROFILES].map((p) => p.href),
    },
    {
      "@type": "WebSite",
      "@id": "https://ozonextravel.com/#website",
      name: "Ozonex",
      url: "https://ozonextravel.com/",
      publisher: { "@id": "https://ozonextravel.com/#organization" },
    },
    {
      "@type": "SoftwareApplication",
      name: "Ozonex",
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "Corporate travel management software",
      operatingSystem: "Web",
      url: "https://ozonextravel.com/product",
      publisher: { "@id": "https://ozonextravel.com/#organization" },
    },
  ],
};

// Search title and description for ozonextravel.ae. ozonextravel.com keeps its own below.
const UAE_TITLE = "Corporate Travel Management Software UAE | Ozonex";
const UAE_DESCRIPTION =
  "Corporate travel management for UAE companies: booking, approvals, travel policy and expenses in one platform, backed by a 24/7 human travel desk.";

export const Route = createFileRoute("/")({
  head: () => {
    const uae = currentMarket() === "uae";
    return {
      meta: [
        { title: uae ? UAE_TITLE : "Corporate Travel Management Software | Ozonex" },
        {
          name: "description",
          content: uae
            ? UAE_DESCRIPTION
            : "Ozonex is a corporate travel management platform for booking, approvals, travel policy compliance and expense tracking, in one place for your whole company.",
        },
        {
          property: "og:title",
          content: uae ? UAE_TITLE : "Corporate Travel Management Software | Ozonex",
        },
        {
          property: "og:description",
          content: uae
            ? UAE_DESCRIPTION
            : "Ozonex is a corporate travel management platform for booking, approvals, travel policy compliance and expense tracking, in one place for your whole company.",
        },
        { property: "og:url", content: siteUrl("/") },
      ],
      links: [{ rel: "canonical", href: siteUrl("/") }],
    };
  },
  component: Index,
});

function Index() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    lenis.on("scroll", () => ScrollTrigger.update());

    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    const reveals = gsap.utils.toArray<HTMLElement>(".reveal");
    reveals.forEach((el) => {
      // Make visible by default in case ScrollTrigger fails
      el.style.opacity = "1";

      gsap.fromTo(
        el,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            toggleActions: "play none none none",
          },
        },
      );
    });

    return () => {
      // ✅ cleanup opens
      clearTimeout(timer);
      lenis.destroy();
      gsap.ticker.remove((time) => lenis.raf(time * 1000));
    }; // ✅ cleanup closes
  }, []); // ✅ useEffect closes

  return (
    // ✅ JSX return is here, OUTSIDE useEffect
    <main className="relative">
      <JsonLd data={homeSchema} />
      <JsonLd data={whatIsCtmFaqSchema} />
      <Nav />
      <ScrollLineV />
      <Hero />
      <LogoStrip />
      <ValueProps />
      <Comparison />
      <Statement />
      <Stats />
      <SavingsCalculator />
      <HorizontalScroll />
      <WhoSection />
      <VideoShowcase />
      <PricingTeaser />
      <WhatIsCtmFaq />

      <GlobalCTA />
      <Footer />
    </main>
  );
}
