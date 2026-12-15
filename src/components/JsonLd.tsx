// Renders JSON-LD in the page body, once.
// Route head() `scripts` were rendered twice in the browser (once in the server HTML,
// again on the client), so every structured-data block appeared twice. A script in the
// body is server-rendered once and kept as-is on hydration. On ozonextravel.ae,
// src/server.ts rewrites the .com URLs inside it to .ae.
export function JsonLd({ data }: { data: unknown }) {
  // Escape <, > and & so the JSON can never close the script tag early.
  const json = JSON.stringify(data).replace(
    /[<>&]/g,
    (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
  );
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
