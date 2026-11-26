import "server-only";
import { z } from "zod";
import { MissingKeyError, isBusy, retryAfter } from "@/backend/groq";
import { logError } from "@/backend/safety/log";
import { clientId, rateLimit } from "@/backend/safety/rate-limit";
import { locales } from "@/shared/languages/locales";
import { assessTextQuality } from "@/shared/utils/text-quality";
import type { AnalyzeErrorCode } from "@/shared/schema/analysis";
import { analyzeDocument, TooLongError } from "./analyze";

const body = z.object({
  text: z.string().min(1).max(60_000),
  language: z.enum(locales),
});

function fail(code: AnalyzeErrorCode, status: number, headers?: HeadersInit) {
  return Response.json(
    { error: code },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

/**
 * POST /api/analyze — the checked document text in, the explanation out.
 * The text is held in memory for this request only, sent to Groq, and never logged.
 */
export async function POST(request: Request) {
  // shortcut: in-memory limit is per server instance; on Vercel use a shared store (Upstash) once traffic is real.
  const limit = rateLimit(`analyze:${clientId(request)}`, 12, 10 * 60_000);
  if (!limit.ok) return fail("busy", 429, { "Retry-After": String(limit.retryAfter) });

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("badRequest", 400);

  // Same check as the "check the text" page: never explain text we couldn't read.
  if (assessTextQuality(parsed.data.text).blocking) return fail("unreadable", 422);

  try {
    const analysis = await analyzeDocument(parsed.data.text, parsed.data.language);
    return Response.json(analysis, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof TooLongError) return fail("tooLong", 413);
    if (isBusy(error)) {
      return fail("busy", 429, { "Retry-After": String(retryAfter(error)) });
    }
    logError("analyze", error);
    if (error instanceof MissingKeyError) return fail("notConfigured", 503);
    return fail("failed", 502);
  }
}
