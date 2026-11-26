/** Multi-page text is joined with a "[Page N]" line before each page. */
const PAGE_MARKER = /^\[Page (\d+)\][ \t]*$/m;

export interface PageText {
  number: number;
  text: string;
}

/** Joins pages into the single text the person checks and we explain. */
export function joinPages(pages: PageText[]): string {
  if (pages.length === 1) return pages[0]?.text ?? "";
  return pages.map((page) => `[Page ${page.number}]\n${page.text}`).join("\n\n");
}

/**
 * Splits text made by joinPages back into pages, after the person may have edited it.
 * Text without markers is one page. Anything typed above the first marker belongs to it.
 */
export function splitPages(text: string): PageText[] {
  const parts = text.split(new RegExp(PAGE_MARKER.source, "gm"));
  if (parts.length === 1) return [{ number: 1, text: text.trim() }];

  const pages: PageText[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    pages.push({ number: Number(parts[i]), text: (parts[i + 1] ?? "").trim() });
  }
  const before = parts[0]?.trim();
  if (before && pages[0]) pages[0].text = `${before}\n${pages[0].text}`;
  return pages;
}
