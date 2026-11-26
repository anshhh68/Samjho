/**
 * Hides account, Aadhaar, card and PAN numbers in what we show and share, keeping the
 * last four characters (XXXX1234). Dates, money amounts and mobile numbers stay readable.
 * The person's own document text is never masked: it stays on their screen only.
 */

/** 9 or more digits, allowing one space or dash of any kind (- ‐ ‑ – —) between them. */
const LONG_NUMBER = /\d(?:[\s\-‐-―]?\d){8,}/gu;
const PAN = /\b[A-Z]{5}\d{4}[A-Z]\b/g;
/**
 * Numbers someone half-masked, like 0045-XXXX-8456 or 4111 **** **** 1234: digits and X or *
 * in groups, 8+ characters. Keeps only the last four digits, like everything else.
 */
const PARTLY_MASKED = /[\dX*](?:[\s\-‐-―]?[\dX*]){7,}/gu;

function isMobile(digits: string): boolean {
  const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return local.length === 10 && /^[6-9]/.test(local);
}

export function maskNumbers(text: string): string {
  return text
    .replace(PAN, (pan) => `XXXXXX${pan.slice(-4)}`)
    .replace(LONG_NUMBER, (match) => {
      const digits = match.replace(/\D/g, "");
      return isMobile(digits) ? match : `XXXX${digits.slice(-4)}`;
    })
    .replace(PARTLY_MASKED, (match) => {
      const digits = match.replace(/\D/g, "");
      const hidden = /[X*]/.test(match);
      // Only touch real partly-masked numbers, not "XXXX1234" (already right) or plain text.
      return hidden && digits.length > 4 ? `XXXX${digits.slice(-4)}` : match;
    });
}
