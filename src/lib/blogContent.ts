// Helpers for rendering Sanity Portable Text blog content: heading anchors,
// the "In this article" table of contents, FAQ grouping and reading time.
// Pure functions (no React) so they work the same during SSR and in the browser.

export type PTSpan = { _type?: string; text?: string; marks?: string[] };
export type PTBlock = {
  _type: string;
  _key?: string;
  style?: string;
  listItem?: string;
  children?: PTSpan[];
  rows?: { cells?: string[] }[];
  [key: string]: unknown;
};

export type TocItem = { id: string; text: string };

export type FaqItem = { question: PTBlock; answer: PTBlock[] };

export type ContentSegment =
  | { kind: "content"; blocks: PTBlock[] }
  | { kind: "faq"; heading: PTBlock; intro: PTBlock[]; items: FaqItem[] };

export function blockKey(block: PTBlock, index: number): string {
  return block._key || `block-${index}`;
}

export function blockText(block: PTBlock): string {
  return (block.children || []).map((c) => c.text || "").join("");
}

// Section-level headings. H1s authored in Sanity are rendered as H2 on the page
// (the post title is the page's only H1), so they count as sections too.
export function isSectionHeading(block: PTBlock): boolean {
  return (
    block._type === "block" && !block.listItem && (block.style === "h1" || block.style === "h2")
  );
}

function isH3(block: PTBlock): boolean {
  return block._type === "block" && !block.listItem && block.style === "h3";
}

export function isFaqHeading(block: PTBlock): boolean {
  return isSectionHeading(block) && /\bfaqs?\b|frequently asked/i.test(blockText(block));
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80)
      .replace(/-+$/g, "") || "section"
  );
}

// Stable, unique id for every H1/H2/H3 block, keyed by the block's _key.
export function headingIds(blocks: PTBlock[]): Map<string, string> {
  const ids = new Map<string, string>();
  const used = new Set<string>();
  blocks.forEach((block, i) => {
    if (block._type !== "block" || block.listItem) return;
    if (block.style !== "h1" && block.style !== "h2" && block.style !== "h3") return;
    const base = slugify(blockText(block));
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    ids.set(blockKey(block, i), id);
  });
  return ids;
}

// "In this article" entries: one per section heading (H1/H2) that has text.
export function buildToc(blocks: PTBlock[], ids: Map<string, string>): TocItem[] {
  const items: TocItem[] = [];
  blocks.forEach((block, i) => {
    if (!isSectionHeading(block)) return;
    const text = blockText(block).replace(/\s+/g, " ").trim();
    const id = ids.get(blockKey(block, i));
    if (text && id) items.push({ id, text });
  });
  return items;
}

// Splits content into normal runs and FAQ sections. A FAQ section starts at an H1/H2 whose
// text mentions FAQ / "Frequently asked" and runs until the next H1/H2. Inside it, every H3
// starts a question; the blocks after it (until the next H3) are its answer. Content before
// the first H3 is kept as the section intro. Nothing is dropped or reordered.
export function segmentContent(blocks: PTBlock[]): ContentSegment[] {
  const segments: ContentSegment[] = [];
  let run: PTBlock[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];
    if (!isFaqHeading(block)) {
      run.push(block);
      i++;
      continue;
    }

    if (run.length) segments.push({ kind: "content", blocks: run });
    run = [];

    let end = i + 1;
    while (end < blocks.length && !isSectionHeading(blocks[end])) end++;
    const body = blocks.slice(i + 1, end);

    const intro: PTBlock[] = [];
    const items: FaqItem[] = [];
    for (const b of body) {
      if (isH3(b)) items.push({ question: b, answer: [] });
      else if (items.length) items[items.length - 1].answer.push(b);
      else intro.push(b);
    }

    segments.push({ kind: "faq", heading: block, intro, items });
    i = end;
  }

  if (run.length) segments.push({ kind: "content", blocks: run });
  return segments;
}

export function readingMinutes(blocks: PTBlock[], ...extra: (string | null | undefined)[]): number {
  let words = 0;
  const count = (s: string) => {
    const m = s.trim().match(/\S+/g);
    words += m ? m.length : 0;
  };
  for (const b of blocks) {
    if (b._type === "block") count(blockText(b));
    else if (b._type === "table") (b.rows || []).forEach((r) => (r.cells || []).forEach(count));
  }
  extra.forEach((s) => s && count(s));
  return Math.max(1, Math.round(words / 220));
}
