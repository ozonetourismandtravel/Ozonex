import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Sections";
import { JsonLd } from "@/components/JsonLd";
import { TornEdge } from "@/components/TornEdge";
import { agencyVsPlatformGuideHref } from "@/lib/market";

// Feature page: travel approval workflows (India, ozonextravel.com).
// Keyword Map row 8. Every product claim here is stated on /product
// (Approval Workflows, Policy Management, Integrations, FAQ).
// Performance figures from /product are left out until Product confirms them.

const PAGE_URL = "https://ozonextravel.com/travel-approval-workflows";
const TITLE = "Travel Approval Workflow Software for Companies | Ozonex";
const DESCRIPTION =
  "Route every trip request to the right approver, check it against your travel policy first, and approve in one tap. See Ozonex approvals in a free demo.";

const FAQS: { q: string; a: string }[] = [
  {
    q: "What is a travel approval process?",
    a: "A travel approval process is the set of steps a business trip goes through before it is booked: the employee requests it, the request is checked against the travel policy, and the right manager approves or rejects it. In Ozonex, the policy check runs first and the request then routes to the approver from your live org hierarchy.",
  },
  {
    q: "Who should approve a business trip?",
    a: "Most companies use the line manager for trips within policy and add a department head or finance for trips over budget, international trips or last-minute bookings. Ozonex lets you set these rules by grade, department, route and spend, then routes each request automatically.",
  },
  {
    q: "What happens when the approver is away?",
    a: "The request escalates automatically to the next approver after a time window you configure, so trips are not held up by leave or travel.",
  },
  {
    q: "Can approvers approve from their phone?",
    a: "Yes. Approvers get a push notification or email with the trip details, policy status and estimated cost, and can approve or reject in one tap from any device. Requests can also reach them in Slack or Microsoft Teams.",
  },
  {
    q: "How are out-of-policy trips handled?",
    a: "The employee adds a business justification, and their manager approves the trip and the exception together. Each exception is logged and included in the monthly compliance report for Finance and HR.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const pageSchema = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: TITLE,
  description: DESCRIPTION,
  url: PAGE_URL,
  about: {
    "@type": "SoftwareApplication",
    name: "Ozonex",
    applicationCategory: "BusinessApplication",
  },
};

export const Route = createFileRoute("/travel-approval-workflows")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: PAGE_URL }],
  }),
  component: TravelApprovalWorkflowsPage,
});

// Each site has its own version of this post, so the link is picked per request.
function AgencyVsPlatformLink() {
  return <a href={agencyVsPlatformGuideHref()}>travel agency or online booking platform</a>;
}

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "Rules that match how your company approves travel",
    body: (
      <>
        Set approval rules by grade, department, route, cabin class and spend category, with
        unlimited rulesets. A junior analyst and a VP in sales can follow different rules
        automatically. When HR records a promotion, the person's entitlements update as soon as HR
        data syncs. New to writing the rules? Start with our guide to setting up a{" "}
        <a href="/blogs/how-to-set-up-a-corporate-travel-policy-in-india-2025-template">
          travel policy
        </a>
        .
      </>
    ),
  },
  {
    title: "Exceptions without email chains",
    body: (
      <>
        Some out-of-policy trips are legitimate. The employee adds a business justification to the
        request, and their manager approves the trip and the exception in one action. Every
        exception is logged and appears in the monthly compliance report for Finance and HR. It
        also helps to know{" "}
        <a href="/blogs/why-changing-one-flight-can-reprice-your-business-trip">
          why one flight change can reprice a whole trip
        </a>{" "}
        before approving a late change.
      </>
    ),
  },
  {
    title: "A record finance and audit can use",
    body: (
      <>
        Every request, approval, escalation and exception is stored with the trip. Finance sees
        approved spend as cost records the moment trips are confirmed, and monthly compliance
        reports show compliance by department, exceptions by grade and the most common breach
        types. See{" "}
        <a href="/solutions">how approvals work for each team</a>.
      </>
    ),
  },
  {
    title: "Works where your approvers already are",
    body: (
      <>
        Approvers can receive approval requests inside Slack or Microsoft Teams, and HR system
        connections assign each traveller's policy from their grade. If an approval or booking
        can't be resolved in the platform, the Ozonex 24/7 human travel desk takes over. Weighing
        options? Compare a{" "}
        <AgencyVsPlatformLink />
        .
      </>
    ),
  },
];

const primaryBtn: React.CSSProperties = {
  background: "var(--gold)",
  color: "var(--ink)",
  borderRadius: 999,
  padding: "15px 34px",
  fontSize: 14,
  fontFamily: "Poppins, sans-serif",
  letterSpacing: "0.05em",
  textDecoration: "none",
  display: "inline-block",
};

const secondaryBtn: React.CSSProperties = {
  background: "transparent",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.35)",
  borderRadius: 999,
  padding: "15px 34px",
  fontSize: 14,
  fontFamily: "Poppins, sans-serif",
  letterSpacing: "0.05em",
  textDecoration: "none",
  display: "inline-block",
};

function TravelApprovalWorkflowsPage() {
  return (
    <main className="relative taw-page">
      <Nav />
      <JsonLd data={pageSchema} />
      <JsonLd data={faqSchema} />

      {/* HERO */}
      <section
        className="relative w-full overflow-hidden grid-overlay flex flex-col items-center justify-center text-center px-6"
        style={{ background: "var(--ink)", padding: "160px 24px 140px" }}
      >
        <div className="eyebrow" style={{ color: "rgba(255,255,255,0.5)" }}>
          Approval workflows
        </div>
        <h1
          className="font-display mt-8 text-white mx-auto"
          style={{ fontSize: "clamp(36px,6vw,72px)", lineHeight: 1, maxWidth: 980 }}
        >
          Travel approvals that reach the right person, with the policy already checked
        </h1>
        <p
          className="mt-10 mx-auto"
          style={{ maxWidth: 640, fontSize: 17, color: "rgba(255,255,255,0.7)", lineHeight: 1.8 }}
        >
          Most approval delays have three causes: the request reaches the wrong person, at the
          wrong time, without the context to decide. Ozonex removes all three. Every trip request
          is checked against your travel policy first, routed to the right approver from your live
          org hierarchy, and approved in one tap. It is part of{" "}
          <a href="/product" style={{ color: "var(--gold)", textDecoration: "underline" }}>
            the full Ozonex platform
          </a>
          .
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4 relative z-10">
          <a href="/pricing#demo" style={primaryBtn}>
            Book a free demo →
          </a>
          <a href="/product" style={secondaryBtn}>
            See the platform
          </a>
        </div>
        <TornEdge fill="var(--cream)" position="bottom" />
      </section>

      {/* SECTIONS */}
      <section style={{ background: "var(--cream)", padding: "100px 24px" }}>
        <div className="taw-grid max-w-[1180px] mx-auto">
          {SECTIONS.map((s) => (
            <article key={s.title} className="taw-card">
              <h2 className="font-display taw-card-title">{s.title}</h2>
              <p className="taw-card-body">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section style={{ background: "#fff", padding: "100px 24px" }} aria-labelledby="taw-faq">
        <div className="max-w-[850px] mx-auto">
          <div className="eyebrow" style={{ color: "var(--gold)" }}>
            FAQ
          </div>
          <h2
            id="taw-faq"
            className="font-display mt-4"
            style={{ fontSize: "clamp(28px,4vw,42px)", color: "var(--ink)", lineHeight: 1.1 }}
          >
            Travel approval questions
          </h2>
          <div className="mt-10">
            {FAQS.map((f) => (
              <div key={f.q} className="taw-faq-item">
                <h3 className="taw-faq-q">{f.q}</h3>
                <p className="taw-faq-a">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section
        className="relative w-full overflow-hidden text-center"
        style={{ background: "var(--ink)", padding: "120px 24px" }}
      >
        <TornEdge fill="#fff" position="top" />
        <h2
          className="font-display text-white mx-auto"
          style={{ fontSize: "clamp(32px,4vw,56px)", lineHeight: 1.05, maxWidth: 820 }}
        >
          See your approval flow in Ozonex
        </h2>
        <p
          className="mt-6 mx-auto"
          style={{ maxWidth: 600, fontSize: 16, color: "rgba(255,255,255,0.65)", lineHeight: 1.8 }}
        >
          In a 30-minute walkthrough we set up a sample approval chain for your org structure and
          show a request going from submission to confirmed booking.
        </p>
        <div className="mt-10">
          <a href="/pricing#demo" style={primaryBtn}>
            Book a free demo →
          </a>
        </div>
      </section>

      <Footer />

      <style>{`
        .taw-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
        .taw-card { background: #fff; border-radius: 20px; padding: 40px 36px; box-shadow: 0 4px 40px rgba(28,20,16,0.06); }
        .taw-card-title { font-size: clamp(22px, 2.4vw, 30px); line-height: 1.15; color: var(--ink); }
        .taw-card-body { margin-top: 16px; font-size: 15px; line-height: 1.8; color: var(--muted-warm); }
        .taw-card-body a, .taw-faq-a a { color: var(--ink); text-decoration: underline; }
        .taw-faq-item { padding: 24px 0; border-bottom: 1px solid #E5DED6; }
        .taw-faq-q { font-size: 18px; font-weight: 600; color: var(--ink); line-height: 1.4; }
        .taw-faq-a { margin-top: 10px; font-size: 16px; line-height: 1.75; color: #3F3A36; }
        @media (max-width: 860px) {
          .taw-grid { grid-template-columns: 1fr; }
          .taw-card { padding: 28px 22px; }
        }
      `}</style>
    </main>
  );
}
