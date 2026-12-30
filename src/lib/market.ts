// Which market (India .com / UAE .ae) the current request is for.
// Works during SSR (reads the incoming request's host) and in the browser.

import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { AE_ORIGIN, COM_ORIGIN, isUaeHost, type Market, type PublishOn } from "./seo";

export { BLOG_MARKET_FILTER, type Market, type PublishOn } from "./seo";

export const currentHostname = createIsomorphicFn()
  .server(() => {
    try {
      return new URL(getRequest().url).hostname;
    } catch {
      return "ozonextravel.com";
    }
  })
  .client(() => window.location.hostname);

export function marketForHost(hostname: string): Market {
  return isUaeHost(hostname) ? "uae" : "india";
}

export function currentMarket(): Market {
  return marketForHost(currentHostname());
}

// The travel expense guide published on each site.
const EXPENSE_GUIDES: Record<Market, { href: string; label: string }> = {
  india: {
    href: "/blogs/travel-expense-management-software-india",
    label: "travel expense management software in India",
  },
  uae: {
    href: "/blogs/travel-expense-management-software-uae",
    label: "travel expense management software for UAE companies",
  },
};

export function expenseGuide(): { href: string; label: string } {
  return EXPENSE_GUIDES[currentMarket()];
}

// The "travel agency vs online booking platform" comparison published on each site.
const AGENCY_VS_PLATFORM_GUIDES: Record<Market, string> = {
  india: "/blogs/corporate-travel-agency-vs-online-booking-platform-india",
  uae: "/blogs/corporate-travel-agency-vs-online-booking-platform-uae",
};

export function agencyVsPlatformGuideHref(): string {
  return AGENCY_VS_PLATFORM_GUIDES[currentMarket()];
}

export function originForMarket(market: Market): string {
  return market === "uae" ? AE_ORIGIN : COM_ORIGIN;
}

// Canonical origin for a post shown on `market`: single-market posts always point at
// their own domain; posts on both sites are self-referencing.
export function canonicalOriginForPost(
  publishOn: PublishOn | null | undefined,
  market: Market,
): string {
  if (publishOn === "india" || publishOn === "uae") return originForMarket(publishOn);
  return originForMarket(market);
}
