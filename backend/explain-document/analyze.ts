import "server-only";
import Groq from "groq-sdk";
import { z } from "zod";
import { ANALYZE_PROMPT_VERSION, analyzeMessages } from "@/backend/prompts/analyze.v1";
import { estimateTokens, groq, isBusy, models, retryAfter } from "@/backend/groq";
import { modelAnalysisSchema, type Analysis, type ModelAnalysis } from "@/shared/schema/analysis";
import { languages, type Locale } from "@/shared/languages/locales";
import { daysUntil, normalizeDate } from "@/shared/utils/dates";
import { detectScripts } from "@/shared/utils/detect-script";
import { maskNumbers } from "@/shared/utils/mask";
import { findQuote } from "@/shared/utils/quotes";

export class TooLongError extends Error {
  override name = "TooLongError";
}

export class InvalidOutputError extends Error {
  override name = "InvalidOutputError";
}

/**
 * Groq's free plan allows 8,000 tokens a minute per model: the prompt (~1,300), the document
 * and the answer (up to 3,000) must all fit. Raise GROQ_MAX_DOCUMENT_TOKENS on a paid plan.
 */
const MAX_ANSWER_TOKENS = 3000;
const maxDocumentTokens = () => serverEnvNumber("GROQ_MAX_DOCUMENT_TOKENS") ?? 3500;

function serverEnvNumber(name: string): number | null {
  const value = Number(process.env[name]);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** The JSON schema Groq must follow. Built once from the Zod schema, minus the $schema tag. */
const jsonSchema = z.toJSONSchema(modelAnalysisSchema) as Record<string, unknown>;
delete jsonSchema.$schema;

const todayInIndia = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export async function analyzeDocument(text: string, language: Locale): Promise<Analysis> {
  const documentText = text.normalize("NFC").trim();
  if (estimateTokens(documentText) > maxDocumentTokens()) throw new TooLongError();

  const info = languages[language];
  const messages = analyzeMessages({
    documentText,
    languageName: `${info.englishName} (${info.nativeName})`,
    scripts:
      detectScripts(documentText)
        .map((s) => s.script)
        .join(", ") || "unknown",
    today: todayInIndia(),
  });

  const { data, model } = await askWithFallback(messages);
  return finish(data, documentText, language, model);
}

type Messages = ReturnType<typeof analyzeMessages>;
type ChatMessage = Messages[number] | { role: "assistant"; content: string };

/**
 * The strong model first. If it's busy (per-minute limit, counted per model) or keeps
 * returning broken answers, the smaller model gets a turn.
 */
async function askWithFallback(
  messages: Messages,
): Promise<{ data: ModelAnalysis; model: string }> {
  const { analyze, chat } = models();
  const order = analyze === chat ? [analyze] : [analyze, chat];
  for (const [index, model] of order.entries()) {
    try {
      return { data: await askModel(model, messages), model };
    } catch (error) {
      // The stronger model is much better at dates and red flags: wait for it if that's quick.
      if (index === 0 && isBusy(error) && retryAfter(error) <= 20) {
        await new Promise((resolve) => setTimeout(resolve, retryAfter(error) * 1000));
        try {
          return { data: await askModel(model, messages), model };
        } catch (retryError) {
          if (!isBusy(retryError)) throw retryError;
        }
        continue;
      }
      const tryNext = isBusy(error) || error instanceof InvalidOutputError;
      if (!tryNext || index === order.length - 1) throw error;
    }
  }
  throw new InvalidOutputError("unreachable");
}

/** Asks once; if the answer doesn't match the schema, shows the model its mistake once. */
async function askModel(model: string, messages: Messages): Promise<ModelAnalysis> {
  let conversation: ChatMessage[] = messages;
  for (let attempt = 0; attempt < 2; attempt++) {
    const { content, problem } = await ask(model, conversation);
    const parsed = problem ? null : modelAnalysisSchema.safeParse(safeJson(content));
    if (parsed?.success) return parsed.data;

    const issues = problem ?? (parsed ? z.prettifyError(parsed.error) : "not valid JSON");
    conversation = [
      ...messages,
      { role: "assistant", content },
      {
        role: "user",
        content: `That answer did not match the required JSON schema (${issues.slice(0, 500)}). Reply again with the complete corrected JSON, including every required field.`,
      },
    ];
  }
  throw new InvalidOutputError("The model did not return valid JSON twice");
}

/**
 * One request. Groq checks strict schemas itself and answers 400 "json_validate_failed" when
 * the model breaks the schema; we treat that like any other wrong answer and retry.
 */
async function ask(model: string, messages: ChatMessage[]) {
  try {
    const response = await groq().chat.completions.create({
      model,
      messages,
      temperature: 0.2,
      reasoning_effort: "low",
      max_completion_tokens: MAX_ANSWER_TOKENS,
      response_format: {
        type: "json_schema",
        json_schema: { name: "document_explanation", strict: true, schema: jsonSchema },
      },
    });
    return { content: response.choices[0]?.message?.content ?? "", problem: null };
  } catch (error) {
    if (!(error instanceof Groq.BadRequestError)) throw error;
    const body = error.error as {
      error?: { code?: string; message?: string; failed_generation?: string };
    };
    if (body?.error?.code !== "json_validate_failed") throw error;
    return {
      content: body.error.failed_generation ?? "",
      problem: body.error.message ?? "schema validation failed",
    };
  }
}

function safeJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}

/** Our checks on the model's answer: real quotes, real dates, masked numbers. */
function finish(
  raw: ModelAnalysis,
  documentText: string,
  language: Locale,
  model: string,
): Analysis {
  const located = <T extends { sourceQuote: string }>(item: T) => ({
    ...item,
    span: findQuote(documentText, item.sourceQuote),
  });

  const analysis: Analysis = {
    ...raw,
    keyPoints: raw.keyPoints.slice(0, 8).map(located),
    deadlines: raw.deadlines.slice(0, 12).map((deadline) => {
      const item = located(deadline);
      return {
        ...item,
        isoDate: item.span ? checkedDate(deadline.date, deadline.sourceQuote) : null,
      };
    }),
    amounts: raw.amounts.slice(0, 12).map(located),
    redFlags: raw.redFlags.slice(0, 8).map(located),
    nextSteps: raw.nextSteps.slice(0, 8),
    partiesAndRefs: raw.partiesAndRefs.slice(0, 12),
    documentText,
    language,
    promptVersion: ANALYZE_PROMPT_VERSION,
    model,
  };
  analysis.urgency.level = requiredUrgency(analysis);
  return maskStrings(analysis);
}

/**
 * The brief's rule, enforced in code rather than trusted to the model: a court summons, or any
 * deadline within 7 days, is always "urgent". We only ever raise the level, never lower it.
 */
function requiredUrgency(analysis: Analysis): Analysis["urgency"]["level"] {
  const soon = analysis.deadlines.some((deadline) => {
    if (!deadline.isoDate) return false;
    const days = daysUntil(deadline.isoDate);
    return days >= 0 && days <= 7;
  });
  return analysis.category === "court_summons" || soon ? "urgent" : analysis.urgency.level;
}

/**
 * A deadline gets a calendar date (and a countdown) only if that date is written in the
 * deadline's own quote. This drops dates the model calculated, or took from the wrong place
 * (like the date the notice was written), which could tell someone a deadline has passed.
 */
function checkedDate(date: string | null, quote: string): string | null {
  const iso = normalizeDate(date);
  if (!iso || !date) return null;
  return quote.includes(date) || normalizeDate(quote) === iso ? iso : null;
}

/** Masks ID numbers in everything we show or share, except quotes and the document itself. */
function maskStrings<T>(value: T, key = ""): T {
  if (typeof value === "string") {
    return (key === "sourceQuote" || key === "documentText" ? value : maskNumbers(value)) as T;
  }
  if (Array.isArray(value)) return value.map((item) => maskStrings(item)) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, maskStrings(v, k)])) as T;
  }
  return value;
}
