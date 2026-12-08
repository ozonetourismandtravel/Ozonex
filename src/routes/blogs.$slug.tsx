import { createFileRoute, notFound } from "@tanstack/react-router";
import { client } from "../lib/sanity";
import { AE_ORIGIN, COM_ORIGIN } from "../lib/seo";
import { BLOG_MARKET_FILTER, canonicalOriginForPost, currentMarket } from "../lib/market";
import { createImageUrlBuilder } from "@sanity/image-url";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, Clock, Plane } from "lucide-react";
import {
  buildToc,
  headingIds,
  readingMinutes,
  segmentContent,
  type ContentSegment,
  type PTBlock,
  type TocItem,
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

    const title = loaderData.seo?.metaTitle || loaderData.title;
    const description = loaderData.seo?.metaDescription || loaderData.excerpt;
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
  const toc = useMemo(() => buildToc(content, ids), [content, ids]);
  const segments = useMemo(() => segmentContent(content), [content]);
  const components = useMemo(() => articleComponents(ids), [ids]);
  const minutes = useMemo(
    () => readingMinutes(content, blog?.title, blog?.excerpt),
    [content, blog?.title, blog?.excerpt],
  );
  const activeId = useActiveHeading(toc);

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
  const showToc = toc.length >= 2;

  return (
    <div className="ozx-blog min-h-screen text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleSchema) }}
      />

      <div className={`ozx-blog-grid${showToc ? "" : " ozx-blog-grid--single"}`}>
        <article className="ozx-article">
          <header className="ozx-article-header">
            <span className="ozx-eyebrow">Insights</span>
            <h1 className="ozx-title">{blog.title}</h1>
            {blog.excerpt && <p className="ozx-dek">{blog.excerpt}</p>}
            <p className="ozx-meta">
              <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>{minutes} min read</span>
            </p>
            {blog.coverImage && (
              <img
                src={urlFor(blog.coverImage).width(1560).fit("max").url()}
                alt={blog.title}
                width={1560}
                height={878}
                fetchPriority="high"
                className="ozx-cover"
              />
            )}
          </header>

          {showToc && (
            <details className="ozx-toc-mobile">
              <summary>
                <span>In this article</span>
                <ChevronDown size={18} strokeWidth={2} aria-hidden="true" />
              </summary>
              <TocList items={toc} activeId={activeId} />
            </details>
          )}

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
              <li>
                <a href="/product">How Ozonex handles booking, approvals, policy and expenses</a>
              </li>
              <li>
                <a href="/solutions">Ozonex for finance, HR and travel teams</a>
              </li>
            </ul>
          </nav>
        </article>

        {showToc && (
          <aside className="ozx-toc-desktop" aria-label="In this article">
            <div className="ozx-toc-sticky">
              <p className="ozx-toc-title">In this article</p>
              <TocList items={toc} activeId={activeId} />
            </div>
          </aside>
        )}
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

function TocList({ items, activeId }: { items: TocItem[]; activeId: string | null }) {
  return (
    <ol className="ozx-toc-list">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            aria-current={item.id === activeId ? "location" : undefined}
            onClick={(e) => {
              // Close the mobile panel after picking a section.
              const details = (e.currentTarget as HTMLElement).closest("details");
              if (details) details.open = false;
            }}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

// Highlights the section currently being read in the table of contents.
function useActiveHeading(items: TocItem[]): string | null {
  const [active, setActive] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) return;
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => !!el);
    if (!headings.length) return;

    const update = () => {
      const offset = 140;
      let current = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top - offset <= 0) current = h.id;
        else break;
      }
      setActive(current);
    };

    const observer = new IntersectionObserver(update, { rootMargin: "-120px 0px -60% 0px" });
    headings.forEach((h) => observer.observe(h));
    update();
    return () => observer.disconnect();
  }, [items]);

  return active;
}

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
