import type { Span } from "@/shared/schema/analysis";

/**
 * Finds a quote the AI copied from the document, so we can highlight it.
 * The AI often changes spacing, quote marks or dashes, and OCR adds stray spaces
 * ("F lat No."), so we compare normalised text and map the match back to the original.
 */

const SPACE = /\s/u;
const IGNORED = /[​‌‍﻿]/u; // zero-width characters

function normalizeChar(char: string): string {
  if (SPACE.test(char)) return " ";
  if ("‘’`´′".includes(char)) return "'";
  if ("“”„″".includes(char)) return '"';
  if ("–—‑−".includes(char)) return "-";
  return char.toLowerCase();
}

interface Normalized {
  text: string;
  /** For each character of `text`, where it starts and ends in the original. */
  starts: number[];
  ends: number[];
}

function normalize(original: string, dropSpaces: boolean): Normalized {
  const out: Normalized = { text: "", starts: [], ends: [] };
  let index = 0;
  for (const char of original) {
    const start = index;
    index += char.length;
    if (IGNORED.test(char)) continue;
    const mapped = normalizeChar(char);
    if (mapped === " " && (dropSpaces || out.text.endsWith(" ") || out.text === "")) continue;
    for (const unit of mapped) {
      out.text += unit;
      out.starts.push(start);
      out.ends.push(index);
    }
  }
  return out;
}

function search(document: string, quote: string, dropSpaces: boolean): Span | null {
  const doc = normalize(document, dropSpaces);
  const needle = normalize(quote, dropSpaces).text.trim();
  if (needle.length < 4) return null;
  const at = doc.text.indexOf(needle);
  if (at < 0) return null;
  return { start: doc.starts[at] ?? 0, end: doc.ends[at + needle.length - 1] ?? 0 };
}

/**
 * Where `quote` appears in `documentText`, or null if it doesn't (then the AI paraphrased or
 * made it up, and we don't highlight anything). Both should already be NFC-normalised.
 */
export function findQuote(documentText: string, quote: string): Span | null {
  const trimmed = quote.trim().replace(/^["'“‘]+|["'”’.…]+$/gu, "");
  if (!trimmed) return null;
  return search(documentText, trimmed, false) ?? search(documentText, trimmed, true);
}
