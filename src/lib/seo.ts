// Shared SEO helpers for the two market sites served by this one codebase:
//   ozonextravel.com -> India (en-IN, x-default)
//   ozonextravel.ae  -> UAE   (en-AE)
//
// Route head() functions write .com URLs. On the .ae host, src/server.ts rewrites
// them to .ae in the server-rendered HTML, so each domain gets self-referencing
// canonicals. siteOrigin() keeps client-side navigation consistent with that.

export const COM_ORIGIN = "https://ozonextravel.com";
export const AE_ORIGIN = "https://ozonextravel.ae";

// Google Tag Manager container for ozonextravel.ae
export const AE_GTM_ID = "GTM-MVBFJJCH";

// Official brand profiles: Organization sameAs and the footer's social links.
export const SOCIAL_PROFILES = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/103752306/" },
  { label: "X (UAE)", href: "https://x.com/ozonedxb" },
  { label: "X (India)", href: "https://x.com/Ozonetourism_14" },
  { label: "YouTube (UAE)", href: "https://www.youtube.com/@OzoneTourismAndTravelLLC" },
  { label: "YouTube (India)", href: "https://www.youtube.com/@ozonetourism" },
] as const;

// Directory listings: added to the Organization schema's sameAs only (not shown in the footer).
// Add Capterra, Crunchbase etc. here once a live profile exists.
export const DIRECTORY_PROFILES = [
  { label: "G2", href: "https://www.g2.com/products/ozonex/reviews" },
] as const;

// Google Analytics 4 (Google tag) for ozonextravel.com
export const COM_GA4_ID = "G-70VQN43JLV";

// Blog "Publish on" (Sanity field publishOn): "india" = .com only, "uae" = .ae only,
// "both" = both sites. Posts saved before the field existed have no value and show on both.
export type Market = "india" | "uae";
export type PublishOn = Market | "both";

// GROQ condition: post is published on $market.
export const BLOG_MARKET_FILTER = `(!defined(publishOn) || publishOn == "both" || publishOn == $market)`;

export function isUaeHost(hostname: string): boolean {
  return hostname.toLowerCase().endsWith(".ae");
}

export function originForHost(hostname: string): string {
  return isUaeHost(hostname) ? AE_ORIGIN : COM_ORIGIN;
}

export function siteOrigin(): string {
  if (typeof window === "undefined") return COM_ORIGIN;
  return originForHost(window.location.hostname);
}

export function siteUrl(path: string): string {
  if (path === "/" || path === "") return `${siteOrigin()}/`;
  const clean = path.replace(/\/+$/, "");
  return `${siteOrigin()}${clean.startsWith("/") ? clean : `/${clean}`}`;
}

// Public, indexable routes. Used for sitemap.xml.
export const STATIC_PATHS = [
  "/",
  "/product",
  "/solutions",
  "/pricing",
  "/about",
  "/blogs",
  "/mice-events",
  "/b2b",
  "/b2e",
  "/cbt",
  "/register",
  "/privacy",
] as const;

// India-only pages (city landing pages, India feature pages): listed only in the .com sitemap;
// on .ae they canonicalise to .com.
export const INDIA_ONLY_PATHS = [
  "/corporate-travel-management-bangalore",
  "/corporate-travel-management-chennai",
  "/corporate-travel-management-delhi",
  "/travel-approval-workflows",
] as const;

// Older posts that replace their "updated July 2026" versions (approved D13, 1 Dec 2026).
// The newer URLs 301 to these and are left out of the sitemap and the /blogs listing.
export const MERGED_BLOG_SLUGS: Record<string, string> = {
  "what-is-corporate-travel-management-a-complete-india-guide-updated-july-2026":
    "what-is-corporate-travel-management-a-complete-india-guide",
  "how-to-manage-employee-business-travel-expenses-in-india-the-complete-guide-updated-july-2026":
    "how-to-manage-employee-business-travel-expenses-in-india",
  "navan-vs-mybiz-vs-ozonex-which-corporate-travel-platform-is-right-for-indian-companies-updated-july-2026":
    "navan-vs-mybiz-vs-ozonex-which-corporate-travel-platform-is-right-for-indian-companies",
  "how-to-save-30-on-corporate-travel-in-india-12-proven-strategies-updated-july-2026":
    "how-to-save-30-on-corporate-travel-in-india-12-proven-strategies",
};
