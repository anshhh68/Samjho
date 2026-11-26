/**
 * Turns dates as written in Indian documents into ISO (YYYY-MM-DD), in code, not by the AI.
 * Handles DD/MM/YYYY (Indian order), ISO, "15th March 2026", Hindi month names and
 * Indian-script digits (१४/१२/२०२६).
 */

/** Zero digit of each Indian script; the next nine code points are 1–9. */
const ZERO_DIGITS = [0x0966, 0x09e6, 0x0a66, 0x0ae6, 0x0b66, 0x0be6, 0x0c66, 0x0ce6, 0x0d66];

export function toAsciiDigits(text: string): string {
  return text.replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/g, (char) => {
    const code = char.codePointAt(0) ?? 0;
    const zero = ZERO_DIGITS.find((z) => code >= z && code <= z + 9) ?? code;
    return String(code - zero);
  });
}

const MONTHS: [number, string[]][] = [
  [1, ["january", "jan", "जनवरी"]],
  [2, ["february", "feb", "फ़रवरी", "फरवरी"]],
  [3, ["march", "mar", "मार्च"]],
  [4, ["april", "apr", "अप्रैल", "अप्रेल"]],
  [5, ["may", "मई"]],
  [6, ["june", "jun", "जून"]],
  [7, ["july", "jul", "जुलाई"]],
  [8, ["august", "aug", "अगस्त"]],
  [9, ["september", "sept", "sep", "सितंबर", "सितम्बर"]],
  [10, ["october", "oct", "अक्टूबर", "अक्तूबर"]],
  [11, ["november", "nov", "नवंबर", "नवम्बर"]],
  [12, ["december", "dec", "दिसंबर", "दिसम्बर"]],
];

function monthNumber(word: string): number | null {
  for (const [number, names] of MONTHS) if (names.includes(word)) return number;
  return null;
}

function iso(year: number, month: number, day: number): string | null {
  const fullYear = year < 100 ? 2000 + year : year;
  const date = new Date(Date.UTC(fullYear, month - 1, day));
  const valid =
    date.getUTCFullYear() === fullYear &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day;
  if (!valid || fullYear < 1900 || fullYear > 2200) return null;
  return `${fullYear}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function normalizeDate(input: string | null | undefined): string | null {
  if (!input) return null;
  const s = toAsciiDigits(input)
    .normalize("NFC")
    .toLowerCase()
    .replace(/(\d)(st|nd|rd|th)\b/g, "$1")
    .replace(/\b(the|day|of)\b/g, " ")
    .replace(/[,]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  let m = s.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return iso(Number(m[1]), Number(m[2]), Number(m[3]));

  // Numbers only: Indian documents write day first.
  m = s.match(/(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{2}|\d{4})\b/);
  if (m) return iso(Number(m[3]), Number(m[2]), Number(m[1]));

  // "15 march 2026" / "15 मार्च 2026"
  m = s.match(/(\d{1,2})\s+([\p{L}\p{M}]+)\.?\s+(\d{4})/u);
  if (m) {
    const month = monthNumber(m[2] ?? "");
    if (month) return iso(Number(m[3]), month, Number(m[1]));
  }

  // "march 15 2026"
  m = s.match(/([\p{L}\p{M}]+)\.?\s+(\d{1,2})\s+(\d{4})/u);
  if (m) {
    const month = monthNumber(m[1] ?? "");
    if (month) return iso(Number(m[3]), month, Number(m[2]));
  }
  return null;
}

/** Whole days from `today` (the person's own calendar day) to an ISO date. Negative = passed. */
export function daysUntil(isoDate: string, today: Date = new Date()): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  const target = Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1);
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - now) / 86_400_000);
}
