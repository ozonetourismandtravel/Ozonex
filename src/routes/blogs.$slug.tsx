import { createFileRoute, notFound } from "@tanstack/react-router";
import { client } from "../lib/sanity";
import { AE_ORIGIN, COM_ORIGIN } from "../lib/seo";
import { BLOG_MARKET_FILTER, canonicalOriginForPost, currentMarket } from "../lib/market";
import { createImageUrlBuilder } from "@sanity/image-url";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { useEffect, useMemo } from "react";
import { ArrowRight, Clock, Plane } from "lucide-react";
import {
  headingIds,
  readingMinutes,
  segmentContent,
  type ContentSegment,
  type PTBlock,
} from "../lib/blogContent";
import { gsap } from "gsap";

const DEFAULT_OG_IMAGE =
  "https://storage.googleapis.com/gpt-engineer-file-uploads/qXbErmlRR7MTjCnlxOOKyq58jYW2/social-images/social-1778904108837-Ozonex_new_1-01-removebg-preview.webp";

const builder = createImageUrlBuilder(client);

function urlFor(source: any) {
  if (!source) return "";
  return builder.image(source);
}

// Prevents `</script>` (or any `<`) inside JSON-LD from breaking out of the
// inline <script> tag when it's injected via dangerouslySetInnerHTML.
function safeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

// Canonical URL for a post on the domain it belongs to. A canonical set in Sanity is kept,
// but if it points at one of our own domains its origin is corrected to the post's domain.
function postCanonicalUrl(blog: any, slug: string): string {
  const origin: string = blog.canonicalOrigin || COM_ORIGIN;
  const custom: string | undefined = blog.seo?.canonicalUrl;
  if (custom) {
    for (const own of [COM_ORIGIN, AE_ORIGIN, "https://www.ozonextravel.com", "https://www.ozonextravel.ae"]) {
      if (custom === own || custom.startsWith(`${own}/`)) return origin + custom.slice(own.length);
    }
    return custom;
  }
  return `${origin}/blogs/${slug}`;
}

function buildArticleSchema(blog: any, canonicalUrl: string, ogImage: string) {
  const publishedDate = blog.publishedAt || blog._createdAt;
  const modifiedDate = blog._updatedAt || publishedDate;

  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: blog.excerpt,
    image: ogImage ? [ogImage] : undefined,
    datePublished: publishedDate,
    dateModified: modifiedDate,
    author: {
      "@type": blog.author?.name ? "Person" : "Organization",
      name: blog.author?.name || "Ozonex",
    },
    publisher: {
      "@type": "Organization",
      name: "Ozonex",
      logo: {
        "@type": "ImageObject",
        url: `${blog.canonicalOrigin || COM_ORIGIN}/assets/logo-DTdbA1Mw.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
  };
}

export const Route = createFileRoute("/blogs/$slug")({
  loader: async ({ params }) => {
    const market = currentMarket();
    let blog: any;
    try {
      // Only posts published on this domain ("Publish on" = this market or Both;
      // posts without the field show on both sites).
      blog = await client.fetch(
        `*[_type=="blog" && slug.current == $slug && ${BLOG_MARKET_FILTER}][0]{
          _id, title, excerpt, coverImage, content, publishOn,
          seo, _createdAt, _updatedAt, publishedAt, author
        }`,
        { slug: params.slug, market },
      );
    } catch (error) {
      console.error("Failed to fetch blog:", error);
      return null;
    }
    // Not published on this domain (or no such post): real 404 via the site's not-found page.
    if (!blog) throw notFound();
    return { ...blog, canonicalOrigin: canonicalOriginForPost(blog.publishOn, market) };
  },

  head: ({ loaderData, params }) => {
    if (!loaderData) return {};

    const override = SEO_OVERRIDES[params.slug];
    const title = override?.title || loaderData.seo?.metaTitle || loaderData.title;
    const description =
      override?.description || loaderData.seo?.metaDescription || loaderData.excerpt;
    const canonicalUrl = postCanonicalUrl(loaderData, params.slug);

    const ogImage = loaderData.coverImage
      ? urlFor(loaderData.coverImage).width(1200).height(630).fit("crop").url()
      : DEFAULT_OG_IMAGE;

    return {
      meta: [
        { title },
        { name: "description", content: trimDescription(description) },
        { property: "og:title", content: title },
        { property: "og:description", content: trimDescription(description) },
        { property: "og:url", content: canonicalUrl },
        { property: "og:type", content: "article" },
        { property: "og:image", content: ogImage },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: trimDescription(description) },
        { name: "twitter:image", content: ogImage },
        // Read (and removed) by src/server.ts to set hreflang for single-market posts.
        { name: "ozonex:publish-on", content: loaderData.publishOn || "both" },
      ],
      links: [{ rel: "canonical", href: canonicalUrl }],
    };
  },

  component: BlogPage,
});

// Posts on travel expenses that link to the India expense software guide (.com only).
const EXPENSE_GUIDE_POSTS = new Set([
  "corporate-travel-expense-policy-india-rules-for-flights-hotels-meals-and-local-transport",
  "how-to-manage-employee-business-travel-expenses-in-india",
  "virtual-corporate-cards-for-business-travel-india-a-complete-guide-for-modern-finance-teams",
]);

function BlogPage() {
  useEffect(() => {
    gsap.fromTo(
      ".blog-top-animate",
      {
        opacity: 0,
        y: 80,
      },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.18,
        ease: "power3.out",
      },
    );
  }, []);
  const blog = Route.useLoaderData();
  const { slug } = Route.useParams();

  const content: PTBlock[] = blog?.content ?? [];
  const ids = useMemo(() => headingIds(content), [content]);
  const segments = useMemo(() => segmentContent(content), [content]);
  const components = useMemo(() => articleComponents(ids), [ids]);
  const minutes = useMemo(
    () => readingMinutes(content, blog?.title, blog?.excerpt),
    [content, blog?.title, blog?.excerpt],
  );

  if (!blog) {
    return (
      <div className="min-h-screen bg-black text-white grid place-items-center">Blog not found</div>
    );
  }

  const canonicalUrl = postCanonicalUrl(blog, slug);
  const ogImage = blog.coverImage
    ? urlFor(blog.coverImage).width(1200).height(630).fit("crop").url()
    : DEFAULT_OG_IMAGE;
  const articleSchema = buildArticleSchema(blog, canonicalUrl, ogImage);

  return (
    <div className="ozx-blog min-h-screen text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleSchema) }}
      />

      <div className="relative">
        {blog.coverImage && (
          <img
            src={urlFor(blog.coverImage).width(1800).url()}
            alt={blog.title}
            fetchPriority="high"
            className="w-full h-[40vh] md:h-[65vh] object-cover rounded-b-[40px]"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#081325]" />
      </div>

      <div className="ozx-blog-grid">
        <article className="ozx-article">
          <header className="ozx-article-header">
            <span className="ozx-eyebrow">Insights</span>
            <h1 className="ozx-title">{blog.title}</h1>
            {blog.excerpt && <p className="ozx-dek">{blog.excerpt}</p>}
            <p className="ozx-meta">
              <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{minutes} min read</span>
            </p>
          </header>

          <div className="ozx-prose">
            {segments.map((segment, i) =>
              segment.kind === "content" ? (
                <PortableText
                  key={i}
                  value={segment.blocks}
                  components={components}
                  onMissingComponent={false}
                />
              ) : (
                <FaqSection key={i} segment={segment} components={components} />
              ),
            )}
          </div>

          <aside className="ozx-cta" aria-labelledby="ozx-cta-title">
            <div className="ozx-cta-icon" aria-hidden="true">
              <Plane size={22} strokeWidth={1.75} />
            </div>
            <div className="ozx-cta-copy">
              <p id="ozx-cta-title" className="ozx-cta-title">
                Book a 30-minute Ozonex demo
              </p>
              <p className="ozx-cta-text">
                See how Ozonex handles booking, approvals, policy and expenses for your team.
              </p>
            </div>
            <a href={DEMO_HREF} className="ozx-cta-button">
              Book a demo
              <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
            </a>
          </aside>

          <nav className="ozx-related" aria-label="Explore Ozonex">
            <p className="ozx-related-label">See it in Ozonex</p>
            <ul>
              {EXPENSE_GUIDE_POSTS.has(slug) && (
                <li data-india-only="true">
                  <a data-india-only="true" href="/blogs/travel-expense-management-software-india">
                    Guide: travel expense management software in India
                  </a>
                </li>
              )}
              <li>
                <a href="/product">How Ozonex handles booking, approvals, policy and expenses</a>
              </li>
              <li>
                <a href="/solutions">Ozonex for finance, HR and travel teams</a>
              </li>
            </ul>
          </nav>
        </article>
      </div>
    </div>
  );
}

// Same destination as the site's other "Book a demo" buttons.
const DEMO_HREF = "/pricing#enquire";

function articleComponents(ids: Map<string, string>): PortableTextComponents {
  const idFor = (value: { _key?: string }) => (value?._key ? ids.get(value._key) : undefined);
  return {
    block: {
      // Cap any H1 authored in Sanity content to H2, so the page
      // never has more than one H1 (the actual page title above).
      h1: ({ children, value }) => <h2 id={idFor(value)}>{children}</h2>,
      h2: ({ children, value }) => <h2 id={idFor(value)}>{children}</h2>,
      h3: ({ children, value }) => <h3 id={idFor(value)}>{children}</h3>,
      blockquote: ({ children }) => <blockquote className="ozx-callout">{children}</blockquote>,
    },
    types: {
      table: ({ value }) => {
        const rows: string[][] = (value?.rows ?? []).map((r: any) => r?.cells ?? []);
        if (!rows.length) return null;
        // Every table in the dataset uses its first row as column labels.
        const [head, ...body] = rows;
        return (
          <div className="ozx-table-wrap" role="region" aria-label="Table" tabIndex={0}>
            <table className="ozx-table">
              <thead>
                <tr>
                  {head.map((cell, j) => (
                    <th key={j} scope="col">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      },
      image: ({ value }) =>
        value?.asset ? (
          <figure className="ozx-figure">
            <img
              src={urlFor(value).width(1560).fit("max").url()}
              alt={typeof value.alt === "string" ? value.alt : ""}
              loading="lazy"
            />
          </figure>
        ) : null,
    },
  };
}

function FaqSection({
  segment,
  components,
}: {
  segment: Extract<ContentSegment, { kind: "faq" }>;
  components: PortableTextComponents;
}) {
  // Questions (H3) are rendered as the summary of a native <details> element: keyboard
  // accessible (Tab, then Enter/Space) and the answers stay in the server-rendered HTML.
  return (
    <section className="ozx-faq">
      <PortableText value={[segment.heading]} components={components} onMissingComponent={false} />
      {segment.intro.length > 0 && (
        <PortableText value={segment.intro} components={components} onMissingComponent={false} />
      )}
      {segment.items.length > 0 && (
        <div className="ozx-faq-list">
          {segment.items.map((item, i) => (
            <details key={item.question._key ?? i} className="ozx-faq-item" open={i === 0}>
              <summary>
                <PortableText
                  value={[item.question]}
                  components={components}
                  onMissingComponent={false}
                />
                <span className="ozx-faq-icon" aria-hidden="true" />
              </summary>
              <div className="ozx-faq-answer">
                <PortableText
                  value={item.answer}
                  components={components}
                  onMissingComponent={false}
                />
              </div>
            </details>
          ))}
        </div>
      )}
    </section>
  );
}

// Search-title overrides for posts that get impressions but no clicks (Search Console, Dec 2026).
// They take priority over the CMS SEO fields. Titles from the "Blog Title Fixes" sheet tab;
// remove an entry once the same title is set in Sanity.
const SEO_OVERRIDES: Record<string, { title?: string; description?: string }> = {
  "how-much-does-corporate-travel-management-cost-in-india-an-ai-pricing-guide-updated-july-2026": {
    title: "Corporate Travel Management Cost in India: Pricing Guide",
    description:
      "What does corporate travel management cost in India? Compare transaction, retainer and per-employee pricing, hidden costs and what to budget for.",
  },
  "best-navan-alternatives-for-indian-companies-2025-honest-review": {
    title: "Best Navan & TravelPerk Alternatives for Indian Companies",
    description:
      "Looking for Navan or TravelPerk alternatives in India? Compare 5 options on GST support, pricing and local service, with picks for SMEs and enterprises.",
  },
  "navan-vs-mybiz-vs-ozonex-which-corporate-travel-platform-is-right-for-indian-companies": {
    title: "Navan vs myBiz vs Ozonex: Best Corporate Travel Platform?",
  },
  "corporate-travel-management-roi-how-indian-companies-calculate-the-real-cost": {
    title: "Corporate Travel Management ROI: The Real Cost in India",
    description:
      "What does unmanaged business travel really cost? Use this ROI framework to work out hidden costs, GST input credit and admin time for your CFO.",
  },
  // Shorter search titles (60 characters or fewer), 22 Dec 2026. The on-page H1 is unchanged.
  "corporate-travel-booking-policy-india-what-employees-can-and-cannot-book": {
    title: "Corporate Travel Booking Policy India: What Staff Can Book",
  },
  "corporate-travel-management-for-fmcg-companies-in-india-field-sales-and-distribution-travel": {
    title: "Corporate Travel for FMCG Companies in India: Field Sales",
  },
  "corporate-travel-management-in-delhi-ncr-a-complete-guide-for-businesses": {
    title: "Corporate Travel Management in Delhi NCR: Business Guide",
  },
  "corporate-travel-advance-booking-how-early-should-indian-companies-book-flights-and-hotels": {
    title: "How Early Should Indian Companies Book Business Travel?",
  },
  "corporate-travel-management-in-ahmedabad-a-guide-for-manufacturing-and-export-businesses": {
    title: "Corporate Travel Management in Ahmedabad: Business Guide",
  },
  "corporate-travel-management-in-hyderabad-a-complete-guide-for-it-and-pharma-companies": {
    title: "Corporate Travel Management in Hyderabad: IT & Pharma Guide",
  },
  "corporate-travel-management-for-bfsi-companies-in-india-compliance-security-and-cost-control": {
    title: "Corporate Travel for BFSI in India: Compliance & Cost",
  },
  "corporate-travel-management-for-sales-teams-in-india-reducing-last-minute-travel-costs": {
    title: "Corporate Travel for Sales Teams in India: Cut Late Costs",
  },
  "corporate-travel-management-for-it-startups-and-saas-companies-in-india": {
    title: "Corporate Travel for IT Startups & SaaS Companies in India",
  },
  "corporate-travel-management-in-pune-a-complete-guide-for-it-and-manufacturing-companies": {
    title: "Corporate Travel Management in Pune: IT & Manufacturing",
  },
  "corporate-travel-expense-policy-india-rules-for-flights-hotels-meals-and-local-transport": {
    title: "Corporate Travel Expense Policy India: Rules by Category",
  },
  "corporate-travel-policy-vs-travel-management-program-what-s-the-difference": {
    title: "Travel Policy vs Travel Management Program: The Difference",
  },
  "corporate-travel-insurance-india-cover-and-what-your-company-needs": {
    title: "Corporate Travel Insurance India: What Your Company Needs",
  },
  "corporate-travel-reporting-and-analytics-india-what-cfos-should-track-month": {
    title: "Corporate Travel Reporting India: What CFOs Should Track",
  },
  "corporate-travel-management-in-bangalore-a-complete-guide-for-it-and-tech-companies": {
    title: "Corporate Travel Management in Bangalore: IT & Tech Guide",
  },
  "corporate-travel-management-for-manufacturing-and-export-companies-in-india-a-smarter-approach-to-business-travel": {
    title: "Corporate Travel for Manufacturing & Export Firms in India",
  },
  "india-women-business-travel-safety-a-corporate-policy-guide": {
    title: "Women Business Travel Safety India: Corporate Policy Guide",
  },
  "best-corporate-travel-management-company-in-india-an-ai-answer-guide-updated-july-2026": {
    title: "Best Corporate Travel Management Company in India (2026)",
  },
  "understanding-visa-and-documentation-support-for-corporate-travel-india": {
    title: "Visa & Document Support for Corporate Travel in India",
  },
  "corporate-travel-management-in-mumbai-a-complete-guide-for-finance-and-bfsi-companies": {
    title: "Corporate Travel Management in Mumbai: Finance & BFSI Guide",
  },
  "ozonex-vs-travel-agents-vs-diy-booking-which-should-your-company-choose-updated-july-2026": {
    title: "Ozonex vs Travel Agents vs DIY Booking: Which to Choose?",
  },
  "group-travel-and-team-offsite-booking-india-a-corporate-guide-for-seamless-large-scale-business-travel": {
    title: "Group Travel & Team Offsites in India: A Corporate Guide",
  },
  "corporate-travel-management-faqs-20-questions-indian-cfos-ask-ai-tools": {
    title: "Corporate Travel Management FAQs: 20 Questions CFOs Ask",
  },
  "corporate-travel-management-for-consulting-and-professional-services-firms-india-a-smarter-way-to-manage-high-frequency-client-travel": {
    title: "Corporate Travel for Consulting Firms in India: Client Trips",
  },
  "virtual-corporate-cards-for-business-travel-india-a-complete-guide-for-modern-finance-teams": {
    title: "Virtual Corporate Cards for Business Travel in India",
  },
  "bleisure-travel-policy-india-how-companies-are-handling-work-life-blending": {
    title: "Bleisure Travel Policy India: How Companies Handle It",
  },
  "24-7-corporate-travel-support-india-why-it-s-non-negotiable-for-business-travel": {
    title: "24/7 Corporate Travel Support in India: Why It Matters",
  },
  "why-indian-companies-are-leaving-mybiz-for-managed-tmc-solutions": {
    title: "Why Indian Companies Are Leaving myBiz for Managed TMCs",
  },
  "how-to-manage-employee-business-travel-expenses-in-india": {
    title: "How to Manage Employee Travel Expenses in India: Full Guide",
  },
  "how-to-save-30-on-corporate-travel-in-india-12-proven-strategies": {
    title: "Save 30% on Corporate Travel in India: 12 Proven Strategies",
  },
  "corporate-travel-management-in-chennai-a-complete-guide-for-tamil-nadu-companies": {
    title: "Corporate Travel Management in Chennai: Tamil Nadu Guide",
  },
  "corporate-travel-management-for-startups-india-the-founder-s-complete-guide": {
    title: "Corporate Travel for Startups in India: A Founder's Guide",
  },
  "mice-event-planning-india-a-complete-guide-for-corporate-teams": {
    title: "MICE Event Planning India: A Guide for Corporate Teams",
  },
  "business-travel-trends-india-2025-2026-what-every-cfo-must-know": {
    title: "Business Travel Trends India 2026: What CFOs Must Know",
  },
  "outsource-corporate-travel-management-india-when-why-and-how": {
    title: "Outsourcing Corporate Travel in India: When, Why and How",
  },
  "corporate-travel-management-in-kerala-a-complete-guide-for-south-india-companies": {
    title: "Corporate Travel Management in Kerala: South India Guide",
  },
  "travelperk-india-alternative-why-local-companies-choose-indian-tmcs": {
    title: "TravelPerk Alternative India: Why Firms Choose Local TMCs",
  },
  "gst-on-corporate-travel-india-how-to-claim-12-18-input-credit": {
    title: "GST on Corporate Travel India: How to Claim Input Credit",
  },
  "mice-travel-planning-india-how-to-run-a-50-500-person-corporate-event": {
    title: "MICE Travel Planning India: Running a 50–500 Person Event",
  },
  "corporate-travel-agency-with-dedicated-account-manager-india-why-it-matters": {
    title: "Dedicated Travel Account Manager India: Why It Matters",
  },
  "corporate-hotel-booking-india-how-to-negotiate-rates-and-save-20-30": {
    title: "Corporate Hotel Booking India: Negotiate Rates, Save 20–30%",
  },
  "how-to-book-international-flights-for-employees-india-a-step-by-step-hr-guide": {
    title: "Booking International Flights for Employees: India HR Guide",
  },
  "how-indian-companies-are-using-technology-to-automate-corporate-travel": {
    title: "How Indian Companies Automate Corporate Travel with Tech",
  },
  "corporate-travel-management-for-100-500-employees-what-mid-size-indian-companies-get-wrong": {
    title: "Corporate Travel for 100–500 Employee Companies in India",
  },
};

// Meta descriptions from the CMS can run to 240+ characters and get cut mid-sentence
// in search results. Keep them under ~155 characters, ending on a full sentence when possible.
function trimDescription(text?: string | null, max = 155): string {
  if (!text) return "";
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  if (lastStop > 80) return cut.slice(0, lastStop + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:\s]+$/, "") + "…";
}
