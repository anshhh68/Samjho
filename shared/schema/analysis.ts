import { z } from "zod";

/**
 * The explanation of one document.
 * `modelAnalysisSchema` is what the AI must return (sent to Groq as a strict JSON schema).
 * `Analysis` is what the results page receives, after our code has checked quotes,
 * fixed dates and masked numbers (backend/explain-document/analyze.ts).
 */

export const CATEGORIES = [
  "rental",
  "banking_loan",
  "court_summons",
  "legal_notice",
  "employment",
  "consumer",
  "tax",
  "government",
  "insurance",
  "other",
] as const;

export const URGENCY_LEVELS = ["low", "medium", "high", "urgent"] as const;

const text = z.string();
/** Exact words copied from the document, so we can highlight them. "" when there are none. */
const sourceQuote = z.string();

export const modelAnalysisSchema = z.object({
  documentType: text,
  category: z.enum(CATEGORIES),
  issuer: text.nullable(),
  summary: text,
  urgency: z.object({ level: z.enum(URGENCY_LEVELS), reason: text }),
  keyPoints: z.array(z.object({ title: text, explanation: text, sourceQuote })),
  deadlines: z.array(
    z.object({
      description: text,
      /** As written in the document (e.g. "14/12/2026"); our code turns it into ISO. */
      date: text.nullable(),
      /** For limits like "within 60 days of receiving this notice". */
      relativeText: text.nullable(),
      consequence: text,
      sourceQuote,
    }),
  ),
  amounts: z.array(z.object({ label: text, value: text, sourceQuote })),
  nextSteps: z.array(z.object({ step: text, why: text })),
  redFlags: z.array(z.object({ issue: text, explanation: text, sourceQuote })),
  partiesAndRefs: z.array(z.object({ label: text, value: text })),
  recommendedProfessional: z.object({ type: text, searchQuery: text, why: text }),
  confidence: z.enum(["high", "medium", "low"]),
  ocrQualityNote: text.nullable(),
  outputLanguage: text,
});

export type ModelAnalysis = z.infer<typeof modelAnalysisSchema>;
export type Category = (typeof CATEGORIES)[number];
export type UrgencyLevel = (typeof URGENCY_LEVELS)[number];

/** Where a quote sits in `Analysis.documentText` (character offsets). */
export interface Span {
  start: number;
  end: number;
}

type WithSpan<T> = Omit<T, "sourceQuote"> & { sourceQuote: string; span: Span | null };
type Item<K extends keyof ModelAnalysis> = ModelAnalysis[K] extends (infer U)[] ? U : never;

export interface Analysis extends Omit<
  ModelAnalysis,
  "keyPoints" | "deadlines" | "amounts" | "redFlags"
> {
  keyPoints: WithSpan<Item<"keyPoints">>[];
  deadlines: (WithSpan<Item<"deadlines">> & { isoDate: string | null })[];
  amounts: WithSpan<Item<"amounts">>[];
  redFlags: WithSpan<Item<"redFlags">>[];
  /** The document text the spans point into (Unicode-normalised copy of what was sent). */
  documentText: string;
  /** Interface language code the explanation was written in (en, hi…). */
  language: string;
  promptVersion: string;
  /** Which Groq model wrote it (the fallback model is used when the main one is busy). */
  model: string;
}

/** Why an explanation failed. Shown to the person in their language (results.errors.*). */
export type AnalyzeErrorCode =
  "busy" | "tooLong" | "unreadable" | "badRequest" | "notConfigured" | "failed" | "offline";
