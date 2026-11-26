import { splitPages } from "./pages";

/**
 * Decides whether scanned text is good enough to explain.
 * If not, we ask for a clearer photo instead of letting the model guess.
 */
export type QualityIssue = "empty" | "tooShort" | "garbled" | "lowConfidence" | "pageUnreadable";

export interface QualityResult {
  issue: QualityIssue | null;
  /** Blocking issues stop the explanation; the person must retake or fix the text. */
  blocking: boolean;
  /** For "pageUnreadable": which pages we couldn't read. Otherwise empty. */
  pages: number[];
}

const MIN_LETTERS = 40;
/** Lower than MIN_LETTERS: a real last page may hold only a signature block. */
const MIN_PAGE_LETTERS = 15;
const MAX_ODD_TOKEN_SHARE = 0.35;
const MAX_SINGLE_CHAR_SHARE = 0.5;
const MIN_CONFIDENCE = 55;

/** Letters (any script), combining marks, digits and everyday document punctuation. */
const NORMAL_TOKEN = /^[\p{L}\p{M}\p{N}.,:;'"‘’“”()[\]/\\\-–—₹$%&@#*+=?!।॥]+$/u;

function countLetters(text: string): number {
  return text.match(/\p{L}/gu)?.length ?? 0;
}

function isGarbled(text: string): boolean {
  const tokens = text.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return false;
  const odd = tokens.filter((token) => !NORMAL_TOKEN.test(token)).length;
  const singles = tokens.filter((token) => [...token].length === 1).length;
  return (
    odd / tokens.length > MAX_ODD_TOKEN_SHARE || singles / tokens.length > MAX_SINGLE_CHAR_SHARE
  );
}

function ok(issue: QualityIssue | null, blocking: boolean, pages: number[] = []): QualityResult {
  return { issue, blocking, pages };
}

export function assessTextQuality(text: string, confidence: number | null = null): QualityResult {
  // A blurry page among good ones would otherwise vanish inside the joined text,
  // taking its deadline or amount with it. So each page must be readable on its own.
  const pages = splitPages(text);
  if (pages.length > 1) {
    const unreadable = pages
      .filter((page) => countLetters(page.text) < MIN_PAGE_LETTERS || isGarbled(page.text))
      .map((page) => page.number);
    if (unreadable.length > 0 && unreadable.length < pages.length) {
      return ok("pageUnreadable", true, unreadable);
    }
  }

  const letters = countLetters(text);
  if (letters === 0) return ok("empty", true);
  if (letters < MIN_LETTERS) return ok("tooShort", true);
  if (isGarbled(text)) return ok("garbled", true);
  if (confidence !== null && confidence < MIN_CONFIDENCE) return ok("lowConfidence", false);
  return ok(null, false);
}
