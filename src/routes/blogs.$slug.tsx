import { createFileRoute, notFound } from "@tanstack/react-router";
import { client } from "../lib/sanity";
import { AE_ORIGIN, COM_ORIGIN } from "../lib/seo";
import { BLOG_MARKET_FILTER, canonicalOriginForPost, currentMarket } from "../lib/market";
import { createImageUrlBuilder } from "@sanity/image-url";
import { PortableText } from "@portabletext/react";
import { useEffect } from "react";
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
    <div className="min-h-screen bg-[#111827] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleSchema) }}
      />
      <div className="relative">
        {blog?.coverImage && (
          <img
            src={urlFor(blog.coverImage).width(1800).url()}
            alt={blog?.title}
            className="
        w-full
        h-[40vh]
        md:h-[65vh]
        object-cover
        rounded-b-[40px]
      "
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#081325]" />
      </div>
      <div
        className="
max-w-6xl
mx-auto
px-6
py-20
"
      >
        <div
          className="
            inline-block
            px-4
            py-2
            rounded-full
            bg-blue-500/20
            text-blue-300
            text-sm
            mb-6
          "
        >
          INSIGHTS
        </div>

        <h1
          className="
text-5xl
md:text-7xl
font-light
leading-[1]
mb-10
"
        >
          {blog.title}
        </h1>

        <p
          className="
text-2xl
text-white/70
leading-relaxed
mb-16
"
        >
          {blog.excerpt}
        </p>

        <div
          className="
prose
prose-invert
prose-lg
max-w-none

prose-headings:text-white
prose-headings:font-medium

prose-p:text-white/80
prose-p:leading-[2]

prose-h2:text-4xl
prose-h2:mt-20

prose-h3:text-2xl

prose-strong:text-white

prose-ul:text-white/80
prose-li:marker:text-blue-400

prose-blockquote:
border-l-2
border-blue-500
pl-6
"
        >
          <PortableText
            value={blog?.content ?? []}
            components={{
              block: {
                // Cap any H1 authored in Sanity content to H2, so the page
                // never has more than one H1 (the actual page title above).
                h1: ({ children }) => <h2 className="text-4xl mt-20">{children}</h2>,
              },
              types: {
                table: ({ value }) => (
                  <div className="overflow-x-auto my-10">
                    <table
                      className="
                        w-full
                        border
                        border-white/10
                      "
                    >
                      <tbody>
                        {value?.rows?.map((row: any, i: number) => (
                          <tr key={i}>
                            {row?.cells?.map((cell: string, j: number) => (
                              <td
                                key={j}
                                className="
                                      p-4
                                      border
                                      border-white/10
                                    "
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ),
              },
            }}
          />
          <aside className="mt-12 border-t border-black/10 pt-8" aria-label="Explore Ozonex">
            <p className="text-xs uppercase tracking-[0.18em] opacity-60">See it in Ozonex</p>
            <ul className="mt-4 space-y-3">
              <li>
                <a href="/product" className="underline underline-offset-4">
                  How Ozonex handles booking, approvals, policy and expenses
                </a>
              </li>
              <li>
                <a href="/solutions" className="underline underline-offset-4">
                  Ozonex for finance, HR and travel teams
                </a>
              </li>
              <li>
                <a href="/pricing" className="underline underline-offset-4">
                  Book a 30-minute Ozonex demo
                </a>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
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
