import type { Page } from "@playwright/test";
import { buildSample } from "../../fixtures/samples";
import type { Analysis } from "../../shared/schema/analysis";
import { findQuote } from "../../shared/utils/quotes";

/** A fixed stand-in for Groq, so browser tests are fast, repeatable and need no key. */

/** The court summons sample, explained the way /api/analyze would (fixed answer, no Groq). */
export function summonsAnalysis(): Analysis {
  const documentText = buildSample("summons").normalize("NFC");
  const hearing = documentText.match(/on (\d{2}\/\d{2}\/\d{4}) at 11:00 a\.m\./)?.[1] ?? "";
  const [d, m, y] = hearing.split("/");
  const quoted = (sourceQuote: string) => ({
    sourceQuote,
    span: findQuote(documentText, sourceQuote),
  });

  return {
    documentType: "Court summons",
    category: "court_summons",
    issuer: "Civil Court, Nashik",
    summary:
      "The civil court in Nashik is asking you to come to court about a claim for Rs. 2,45,000.",
    urgency: { level: "urgent", reason: "You must appear in court on a fixed date." },
    keyPoints: [
      {
        title: "You must go to court",
        explanation: "Go yourself, or send a lawyer, on the hearing date.",
        ...quoted("YOU ARE HEREBY SUMMONED to appear in this Court in person"),
      },
    ],
    deadlines: [
      {
        description: "Court hearing",
        date: hearing,
        isoDate: `${y}-${m}-${d}`,
        relativeText: null,
        consequence: "If you don't come, the case can be decided without you.",
        ...quoted(`on ${hearing} at 11:00 a.m.`),
      },
      {
        description: "File your written statement",
        date: null,
        isoDate: null,
        relativeText: "Within 30 days of getting this summons",
        consequence: "Your side may not be heard.",
        ...quoted("file your written statement within 30 days"),
      },
    ],
    amounts: [{ label: "Amount claimed", value: "Rs. 2,45,000", ...quoted("Rs. 2,45,000/-") }],
    nextSteps: [
      { step: "Mark the hearing date on your calendar.", why: "Missing it can lose the case." },
      { step: "Call free legal aid on 15100.", why: "You may get a free lawyer." },
      { step: "Collect your bills and receipts.", why: "They support your side." },
    ],
    redFlags: [],
    partiesAndRefs: [{ label: "Case number", value: "Regular Civil Suit No. 412 of 2026" }],
    recommendedProfessional: {
      type: "Civil lawyer",
      searchQuery: "civil lawyer",
      why: "They handle money recovery cases.",
    },
    confidence: "high",
    ocrQualityNote: null,
    outputLanguage: "English",
    documentText,
    language: "en",
    promptVersion: "test",
    model: "test",
  };
}

export async function mockAi(page: Page) {
  await page.route("**/api/analyze", (route) => route.fulfill({ json: summonsAnalysis() }));
  await page.route("**/api/chat", (route) =>
    route.fulfill({
      contentType: "text/plain; charset=utf-8",
      body: "If you miss the hearing, the court can decide the case without you. Call 15100 for free legal aid.",
    }),
  );
}
