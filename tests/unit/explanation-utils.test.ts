import { describe, expect, it } from "vitest";
import { buildSample } from "@/fixtures/samples";
import { daysUntil, normalizeDate } from "@/shared/utils/dates";
import { buildIcs } from "@/shared/utils/ics";
import { maskNumbers } from "@/shared/utils/mask";
import { findQuote } from "@/shared/utils/quotes";

describe("normalizeDate", () => {
  it.each([
    ["14/12/2026", "2026-12-14"],
    ["14-12-2026", "2026-12-14"],
    ["14.12.26", "2026-12-14"],
    ["2026-12-14", "2026-12-14"],
    ["14th December, 2026", "2026-12-14"],
    ["December 14, 2026", "2026-12-14"],
    ["the 5th day of March 2027", "2027-03-05"],
    ["१४/१२/२०२६", "2026-12-14"],
    ["14 दिसंबर 2026", "2026-12-14"],
  ])("%s → %s", (input, expected) => {
    expect(normalizeDate(input)).toBe(expected);
  });

  it("reads numbers day-first, as Indian documents do", () => {
    expect(normalizeDate("03/04/2026")).toBe("2026-04-03");
  });

  it("rejects impossible or missing dates", () => {
    expect(normalizeDate("31/02/2026")).toBeNull();
    expect(normalizeDate("within 60 days")).toBeNull();
    expect(normalizeDate(null)).toBeNull();
  });
});

describe("daysUntil", () => {
  const today = new Date(2026, 10, 26, 23, 30); // late evening must still count as today
  it("counts whole calendar days", () => {
    expect(daysUntil("2026-11-26", today)).toBe(0);
    expect(daysUntil("2026-12-14", today)).toBe(18);
    expect(daysUntil("2026-11-20", today)).toBe(-6);
  });
});

describe("maskNumbers", () => {
  it("hides account, Aadhaar, card and PAN numbers but keeps the last four", () => {
    expect(maskNumbers("A/c 004512300078456")).toBe("A/c XXXX8456");
    expect(maskNumbers("Aadhaar 2345 6789 0123")).toBe("Aadhaar XXXX0123");
    expect(maskNumbers("Card 4111-1111-1111-1234")).toBe("Card XXXX1234");
    expect(maskNumbers("PAN ABCDE1234F")).toBe("PAN XXXXXX234F");
  });

  it("catches numbers split by unusual dashes (seen from the model: U+2011)", () => {
    expect(maskNumbers("खाता संख्या 0045‑1230‑0078‑456")).toBe("खाता संख्या XXXX8456");
    expect(maskNumbers("A/c 0045–1230–0078–456")).toBe("A/c XXXX8456");
  });

  it("finishes numbers the model only half-masked (seen in a Tamil answer)", () => {
    expect(maskNumbers("கணக்கு (0045‑XXXX‑8456)")).toBe("கணக்கு (XXXX8456)");
    expect(maskNumbers("Card 4111 **** **** 1234")).toBe("Card XXXX1234");
    expect(maskNumbers("A/c XXXX8456")).toBe("A/c XXXX8456");
  });

  it("leaves dates, money and mobile numbers alone", () => {
    const text =
      "Pay Rs. 14,62,380/- by 14/12/2026. Call 9876543210 or +91 98765 43210. Pin 452010.";
    expect(maskNumbers(text)).toBe(text);
  });
});

describe("findQuote", () => {
  const doc = buildSample("rent").normalize("NFC");

  it("finds an exact quote", () => {
    const quote = "late charge of Rs. 500/- per day of delay";
    const span = findQuote(doc, quote);
    expect(span && doc.slice(span.start, span.end)).toBe(quote);
  });

  it("tolerates changed spacing, curly quotes and a trailing full stop", () => {
    const span = findQuote(doc, "“LICENSEE”.\n\n1.   PREMISES");
    // Quote marks the AI wraps around a quote are trimmed, so the mark starts at the word.
    expect(span && doc.slice(span.start, span.end)).toBe('LICENSEE".\n\n1. PREMISES');
  });

  it("tolerates OCR splitting a word", () => {
    const ocr = "residing at F lat No. 304, Sai Prasad Apartments";
    const span = findQuote(ocr, "Flat No. 304");
    expect(span && ocr.slice(span.start, span.end)).toBe("F lat No. 304");
  });

  it("finds Hindi quotes", () => {
    const hindi = buildSample("bank").normalize("NFC");
    const quote = "60 (साठ) दिनों के भीतर";
    const span = findQuote(hindi, quote);
    expect(span && hindi.slice(span.start, span.end)).toBe(quote);
  });

  it("returns null for words that aren't in the document", () => {
    expect(findQuote(doc, "the tenant may keep a dog")).toBeNull();
    expect(findQuote(doc, "")).toBeNull();
  });
});

describe("buildIcs", () => {
  const ics = buildIcs(
    [
      {
        date: "2026-12-14",
        title: "Court hearing, Nashik",
        description: "Go to court; bring papers",
      },
    ],
    new Date(Date.UTC(2026, 10, 26)),
  );

  it("makes an all-day event with a reminder the day before", () => {
    expect(ics).toContain("DTSTART;VALUE=DATE:20261214\r\n");
    expect(ics).toContain("DTEND;VALUE=DATE:20261215\r\n");
    expect(ics).toContain("TRIGGER:-P1D");
    expect(ics).toContain("SUMMARY:Court hearing\\, Nashik");
    expect(ics).toContain("DESCRIPTION:Go to court\\; bring papers");
  });

  it("folds long Hindi lines without breaking letters", () => {
    const long = buildIcs([
      { date: "2026-12-14", title: "अदालत में पेशी ".repeat(10), description: "" },
    ]);
    const lines = long.split("\r\n");
    for (const line of lines) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(lines.join("").includes("�")).toBe(false);
    expect(long.replace(/\r\n /g, "")).toContain("अदालत में पेशी अदालत");
  });
});
