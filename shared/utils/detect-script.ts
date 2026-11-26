/** Which writing systems a piece of text uses, by Unicode block. */
export type DocumentScript =
  | "latin"
  | "devanagari"
  | "bengali"
  | "gurmukhi"
  | "gujarati"
  | "odia"
  | "tamil"
  | "telugu"
  | "kannada"
  | "malayalam"
  | "arabic";

const BLOCKS: [DocumentScript, number, number][] = [
  ["devanagari", 0x0900, 0x097f],
  ["bengali", 0x0980, 0x09ff],
  ["gurmukhi", 0x0a00, 0x0a7f],
  ["gujarati", 0x0a80, 0x0aff],
  ["odia", 0x0b00, 0x0b7f],
  ["tamil", 0x0b80, 0x0bff],
  ["telugu", 0x0c00, 0x0c7f],
  ["kannada", 0x0c80, 0x0cff],
  ["malayalam", 0x0d00, 0x0d7f],
  ["arabic", 0x0600, 0x06ff],
];

function scriptOf(codePoint: number): DocumentScript | null {
  if (
    (codePoint >= 0x41 && codePoint <= 0x5a) ||
    (codePoint >= 0x61 && codePoint <= 0x7a) ||
    (codePoint >= 0xc0 && codePoint <= 0x24f)
  ) {
    return "latin";
  }
  for (const [script, start, end] of BLOCKS) {
    if (codePoint >= start && codePoint <= end) return script;
  }
  return null;
}

export interface ScriptShare {
  script: DocumentScript;
  /** 0–1 share of the letters in the text. */
  share: number;
}

/** Scripts making up at least `minShare` of the letters (default 5%), most common first. */
export function detectScripts(text: string, minShare = 0.05): ScriptShare[] {
  const counts = new Map<DocumentScript, number>();
  let total = 0;
  for (const char of text) {
    const script = scriptOf(char.codePointAt(0) ?? 0);
    if (!script) continue;
    counts.set(script, (counts.get(script) ?? 0) + 1);
    total += 1;
  }
  if (total === 0) return [];
  return [...counts.entries()]
    .map(([script, count]) => ({ script, share: count / total }))
    .filter(({ share }) => share > 0 && share >= minShare)
    .sort((a, b) => b.share - a.share);
}
