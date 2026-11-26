import "server-only";
import Groq from "groq-sdk";
import { serverEnv } from "./safety/env";

/** Shared Groq connection for the explanation and the chat. */
let client: Groq | null = null;

export class MissingKeyError extends Error {
  override name = "MissingKeyError";
}

export function groq(): Groq {
  const apiKey = serverEnv().GROQ_API_KEY;
  if (!apiKey) throw new MissingKeyError("GROQ_API_KEY is not set");
  // We handle retries ourselves (switching model when one is busy).
  client ??= new Groq({ apiKey, maxRetries: 0, timeout: 50_000 });
  return client;
}

export function models() {
  const env = serverEnv();
  return {
    analyze: env.GROQ_MODEL_ANALYZE ?? "openai/gpt-oss-120b",
    chat: env.GROQ_MODEL_CHAT ?? "openai/gpt-oss-20b",
  };
}

/** Groq's per-minute token limit was hit (429), or one request is bigger than it (413). */
export function isBusy(error: unknown): boolean {
  return error instanceof Groq.APIError && (error.status === 429 || error.status === 413);
}

/** Seconds Groq asks us to wait, when it says. */
export function retryAfter(error: unknown): number {
  if (!(error instanceof Groq.APIError)) return 30;
  const value = Number(error.headers?.get("retry-after"));
  return Number.isFinite(value) && value > 0 ? Math.ceil(value) : 30;
}

/**
 * Rough token count, to refuse documents that can't fit Groq's free per-minute limit before
 * we send them. Indian scripts use about twice as many tokens per letter as English.
 */
export function estimateTokens(text: string): number {
  let ascii = 0;
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) < 128) ascii++;
  return Math.ceil(ascii / 4 + (text.length - ascii) / 2);
}
