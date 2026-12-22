// AEO answer 1: "What is corporate travel management software?"
// Visible on the homepage, with matching FAQPage JSON-LD (rendered by the homepage).
// Every product claim here is stated on /product and /solutions.

export const WHAT_IS_CTM_QUESTION = "What is corporate travel management software?";
export const WHAT_IS_CTM_ANSWER =
  "Corporate travel management software is one platform where employees book business trips, managers approve them and finance tracks the cost. It applies the company travel policy while people search, routes requests to the right approver and links every booking to an expense record, so spend is visible as it happens rather than at month-end.";

const ROWS: [string, string][] = [
  [
    "Staff book on consumer apps, outside policy",
    "Search results are filtered by the travel policy before they appear",
  ],
  [
    "Approvals chase managers over email",
    "Requests go to the right approver automatically, with escalation if they are away",
  ],
  [
    "Expense reports arrive weeks after the trip",
    "Costs are captured at booking and matched to the trip",
  ],
  [
    "Finance reconciles spreadsheets every month",
    "Spend is reported by department, cost centre and project",
  ],
  [
    "HR cannot see who is travelling where",
    "Travellers are tracked, with alerts and document-expiry reminders",
  ],
];

export const whatIsCtmFaqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: WHAT_IS_CTM_QUESTION,
      acceptedAnswer: { "@type": "Answer", text: WHAT_IS_CTM_ANSWER },
    },
  ],
};

export function WhatIsCtmFaq() {
  return (
    <section className="ctm-faq" aria-labelledby="what-is-ctm">
      <div className="ctm-faq-wrap">
        <div className="ctm-faq-tag">FAQ</div>
        <h2 id="what-is-ctm" className="ctm-faq-heading">
          {WHAT_IS_CTM_QUESTION}
        </h2>
        <p className="ctm-faq-answer">{WHAT_IS_CTM_ANSWER}</p>

        <table className="ctm-faq-table">
          <caption>What it replaces</caption>
          <thead>
            <tr>
              <th scope="col">Without a platform</th>
              <th scope="col">With corporate travel management software</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([before, after]) => (
              <tr key={before}>
                <td>{before}</td>
                <td>{after}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="ctm-faq-text">
          <strong>Who uses it:</strong> HR and admin teams who manage policy and duty of care,
          finance teams who own the travel budget, managers who{" "}
          <a href="/travel-approval-workflows">approve trips</a>, and employees who travel.
        </p>
        <p className="ctm-faq-text">
          <strong>How Ozonex does it:</strong> Ozonex brings booking, approvals, policy and expenses
          into one platform, with separate views for admins, HR, finance, managers and employees. It
          connects to HR and ERP systems such as SAP, Oracle, Workday, Darwinbox and Keka.{" "}
          <a href="/product">See the platform</a> or <a href="/pricing">book a demo</a>.
        </p>
        <p className="ctm-faq-text" data-india-only="true">
          <strong>Comparing expense tools?</strong> Read our guide to{" "}
          <a data-india-only="true" href="/blogs/travel-expense-management-software-india">
            travel expense management software in India
          </a>
          .
        </p>
      </div>

      <style>{`
        .ctm-faq { background: #FFFFFF; padding: 90px 20px; }
        .ctm-faq-wrap { max-width: 850px; margin: 0 auto; }
        .ctm-faq-tag { color: #2563EB; text-transform: uppercase; letter-spacing: 0.2em; font-size: 11px; }
        .ctm-faq-heading { font-size: clamp(28px, 4vw, 42px); line-height: 1.1; color: #1C1410; margin-top: 20px; font-weight: 300; }
        .ctm-faq-answer { margin-top: 24px; font-size: 18px; line-height: 1.7; color: #3F3A36; }
        .ctm-faq-text { margin-top: 18px; font-size: 16px; line-height: 1.7; color: #3F3A36; }
        .ctm-faq-text a { color: #2563EB; text-decoration: underline; }
        .ctm-faq-table { width: 100%; margin-top: 36px; border-collapse: collapse; font-size: 15px; }
        .ctm-faq-table caption { text-align: left; font-weight: 600; color: #1C1410; margin-bottom: 12px; font-size: 16px; }
        .ctm-faq-table th, .ctm-faq-table td { text-align: left; padding: 14px 16px; border-bottom: 1px solid #E5DED6; vertical-align: top; color: #3F3A36; }
        .ctm-faq-table th { color: #1C1410; font-weight: 600; background: #F5F0EA; }
        @media (max-width: 640px) {
          .ctm-faq { padding: 64px 20px; }
          .ctm-faq-table th, .ctm-faq-table td { padding: 10px 8px; font-size: 14px; }
        }
      `}</style>
    </section>
  );
}
