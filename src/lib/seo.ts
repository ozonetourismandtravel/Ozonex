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

// Posts written for India (GST, rupees, Indian cities) that were also showing on .ae.
// On .ae they 301 to the same post on .com and are left out of the sitemap and /blogs listing.
export const INDIA_ONLY_BLOG_SLUGS: ReadonlySet<string> = new Set([
  "corporate-travel-booking-policy-india-what-employees-can-and-cannot-book",
  "corporate-travel-management-for-fmcg-companies-in-india-field-sales-and-distribution-travel",
  "corporate-travel-management-in-delhi-ncr-a-complete-guide-for-businesses",
  "corporate-travel-advance-booking-how-early-should-indian-companies-book-flights-and-hotels",
  "corporate-travel-management-in-ahmedabad-a-guide-for-manufacturing-and-export-businesses",
  "corporate-travel-management-in-hyderabad-a-complete-guide-for-it-and-pharma-companies",
  "corporate-travel-management-for-bfsi-companies-in-india-compliance-security-and-cost-control",
  "corporate-travel-management-for-sales-teams-in-india-reducing-last-minute-travel-costs",
  "corporate-travel-management-for-it-startups-and-saas-companies-in-india",
  "corporate-travel-management-in-pune-a-complete-guide-for-it-and-manufacturing-companies",
  "corporate-travel-expense-policy-india-rules-for-flights-hotels-meals-and-local-transport",
  "corporate-travel-insurance-india-cover-and-what-your-company-needs",
  "corporate-travel-reporting-and-analytics-india-what-cfos-should-track-month",
  "corporate-travel-management-in-bangalore-a-complete-guide-for-it-and-tech-companies",
  "corporate-travel-management-for-manufacturing-and-export-companies-in-india-a-smarter-approach-to-business-travel",
  "india-women-business-travel-safety-a-corporate-policy-guide",
  "best-corporate-travel-management-company-in-india-an-ai-answer-guide-updated-july-2026",
  "how-much-does-corporate-travel-management-cost-in-india-an-ai-pricing-guide-updated-july-2026",
  "understanding-visa-and-documentation-support-for-corporate-travel-india",
  "corporate-travel-management-in-mumbai-a-complete-guide-for-finance-and-bfsi-companies",
  "ozonex-vs-travel-agents-vs-diy-booking-which-should-your-company-choose-updated-july-2026",
  "group-travel-and-team-offsite-booking-india-a-corporate-guide-for-seamless-large-scale-business-travel",
  "corporate-travel-management-faqs-20-questions-indian-cfos-ask-ai-tools",
  "corporate-travel-management-for-consulting-and-professional-services-firms-india-a-smarter-way-to-manage-high-frequency-client-travel",
  "virtual-corporate-cards-for-business-travel-india-a-complete-guide-for-modern-finance-teams",
  "bleisure-travel-policy-india-how-companies-are-handling-work-life-blending",
  "what-is-corporate-travel-management-a-complete-india-guide",
  "24-7-corporate-travel-support-india-why-it-s-non-negotiable-for-business-travel",
  "why-indian-companies-are-leaving-mybiz-for-managed-tmc-solutions",
  "how-to-manage-employee-business-travel-expenses-in-india",
  "how-to-set-up-a-corporate-travel-policy-in-india-2025-template",
  "how-to-save-30-on-corporate-travel-in-india-12-proven-strategies",
  "corporate-travel-management-in-chennai-a-complete-guide-for-tamil-nadu-companies",
  "corporate-travel-management-for-startups-india-the-founder-s-complete-guide",
  "mice-event-planning-india-a-complete-guide-for-corporate-teams",
  "business-travel-trends-india-2025-2026-what-every-cfo-must-know",
  "outsource-corporate-travel-management-india-when-why-and-how",
  "corporate-travel-management-in-kerala-a-complete-guide-for-south-india-companies",
  "travelperk-india-alternative-why-local-companies-choose-indian-tmcs",
  "corporate-travel-management-roi-how-indian-companies-calculate-the-real-cost",
  "gst-on-corporate-travel-india-how-to-claim-12-18-input-credit",
  "mice-travel-planning-india-how-to-run-a-50-500-person-corporate-event",
  "corporate-travel-agency-with-dedicated-account-manager-india-why-it-matters",
  "corporate-hotel-booking-india-how-to-negotiate-rates-and-save-20-30",
  "duty-of-care-in-corporate-travel-india-a-complete-hr-guide",
  "how-to-book-international-flights-for-employees-india-a-step-by-step-hr-guide",
  "how-indian-companies-are-using-technology-to-automate-corporate-travel",
  "corporate-travel-management-for-100-500-employees-what-mid-size-indian-companies-get-wrong",
  "best-navan-alternatives-for-indian-companies-2025-honest-review",
  "navan-vs-mybiz-vs-ozonex-which-corporate-travel-platform-is-right-for-indian-companies",
]);
