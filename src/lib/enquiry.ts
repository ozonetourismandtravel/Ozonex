// POST /api/enquiry — receives the pricing-page enquiry form and emails it
// to the sales inbox via Resend (https://resend.com).
//
// Required Worker secret:
//   RESEND_API_KEY   — `npx wrangler secret put RESEND_API_KEY`
// Optional Worker vars/secrets:
//   ENQUIRY_TO       — recipient (default: tresaj@ozonegroupglobal.com)
//   ENQUIRY_FROM     — sender; must be on a domain verified in Resend,
//                      e.g. "Ozonex Website <enquiries@ozonextravel.com>".
//                      Default "onboarding@resend.dev" only delivers to the
//                      email address that owns the Resend account.

export const ENQUIRY_PATH = "/api/enquiry";

const DEFAULT_TO = "tresaj@ozonegroupglobal.com";
const DEFAULT_FROM = "Ozonex Website <enquiries@ozonextravel.com>";

type EnquiryEnv = {
  RESEND_API_KEY?: string;
  ENQUIRY_TO?: string;
  ENQUIRY_FROM?: string;
};

const FIELDS = ["name", "company", "email", "phone", "teamSize", "service", "message"] as const;
type Field = (typeof FIELDS)[number];
type Enquiry = Record<Field, string>;

const LABELS: Record<Field, string> = {
  name: "Name",
  company: "Company",
  email: "Email",
  phone: "Phone",
  teamSize: "Team Size",
  service: "Service",
  message: "Message",
};

const ALLOWED_ORIGINS = new Set([
  "https://ozonextravel.com",
  "https://www.ozonextravel.com",
  "https://ozonextravel.ae",
  "https://www.ozonextravel.ae",
]);

function json(status: number, data: Record<string, unknown>): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function htmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Drops anything accidentally pasted after the closing ">" (or around a bare address).
function cleanFrom(value?: string): string {
  if (!value) return "";
  const v = value.trim();
  const named = v.match(/^[^<>]*<[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+>/);
  if (named) return named[0].trim();
  const bare = v.match(/^[^\s@<>]+@[^\s@<>]+\.[A-Za-z]+/);
  return bare ? bare[0] : "";
}

function isAllowedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches from some browsers omit it
  if (ALLOWED_ORIGINS.has(origin)) return true;
  // local dev / preview deployments
  try {
    const host = new URL(origin).hostname;
    return host === "localhost" || host === "127.0.0.1" || host.endsWith(".workers.dev");
  } catch {
    return false;
  }
}

export async function handleEnquiry(request: Request, env: unknown): Promise<Response> {
  if (request.method !== "POST") return json(405, { ok: false, error: "Method not allowed" });
  if (!isAllowedOrigin(request)) return json(403, { ok: false, error: "Forbidden" });

  const e = (env ?? {}) as EnquiryEnv;
  if (!e.RESEND_API_KEY) {
    console.error("enquiry: RESEND_API_KEY is not set");
    return json(500, { ok: false, error: "Email is not configured" });
  }

  let raw: Record<string, unknown>;
  try {
    raw = (await request.json()) as Record<string, unknown>;
  } catch {
    return json(400, { ok: false, error: "Invalid request" });
  }

  // Honeypot: real users never fill the hidden "website" field.
  if (typeof raw.website === "string" && raw.website.trim() !== "") {
    return json(200, { ok: true });
  }

  const data = {} as Enquiry;
  for (const f of FIELDS) {
    const v = typeof raw[f] === "string" ? (raw[f] as string).trim() : "";
    data[f] = v.slice(0, f === "message" ? 5000 : 200);
  }

  if (!data.name || !data.email || !data.message) {
    return json(400, { ok: false, error: "Name, email and message are required" });
  }
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(data.email)) {
    return json(400, { ok: false, error: "Please enter a valid email address" });
  }

  const site = new URL(request.url).hostname;
  const subject = `Ozonex Enquiry from ${data.name}${data.company ? ` — ${data.company}` : ""}`
    .replace(/[\r\n]+/g, " ")
    .slice(0, 200);

  const text =
    FIELDS.map((f) => `${LABELS[f]}: ${data[f] || "-"}`).join("\n") + `\n\nSubmitted on: ${site}`;

  const rows = FIELDS.map(
    (f) =>
      `<tr><td style="padding:6px 12px;color:#666;vertical-align:top;white-space:nowrap">${LABELS[f]}</td>` +
      `<td style="padding:6px 12px;white-space:pre-wrap">${htmlEscape(data[f] || "-")}</td></tr>`,
  ).join("");
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:14px">` +
    `<h2 style="margin:0 0 12px">New enquiry from the Ozonex pricing page</h2>` +
    `<table style="border-collapse:collapse">${rows}</table>` +
    `<p style="color:#888;font-size:12px;margin-top:16px">Submitted on ${htmlEscape(site)}. Reply to this email to respond to the sender.</p>` +
    `</div>`;

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${e.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: cleanFrom(e.ENQUIRY_FROM) || DEFAULT_FROM,
      to: [e.ENQUIRY_TO || DEFAULT_TO],
      reply_to: data.email,
      subject,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.error("enquiry: Resend error", res.status, await res.text());
    return json(502, { ok: false, error: "Could not send your enquiry. Please try again." });
  }

  return json(200, { ok: true });
}
