import "server-only";
import { z } from "zod";
import { CHAT_PROMPT_VERSION, chatSystemPrompt } from "@/backend/prompts/chat.v1";
import { estimateTokens, groq, isBusy, MissingKeyError, models } from "@/backend/groq";
import { logError } from "@/backend/safety/log";
import { clientId, rateLimit } from "@/backend/safety/rate-limit";
import { languages, locales } from "@/shared/languages/locales";

const message = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
});

const body = z.object({
  messages: z.array(message).min(1).max(20),
  documentText: z.string().min(1).max(60_000),
  /** The explanation the person is looking at; only a few fields are used. */
  explanation: z.object({
    documentType: z.string(),
    summary: z.string(),
    urgency: z.object({ level: z.string(), reason: z.string() }),
    deadlines: z.array(
      z.object({
        description: z.string(),
        isoDate: z.string().nullable(),
        relativeText: z.string().nullable(),
      }),
    ),
    nextSteps: z.array(z.object({ step: z.string() })),
    redFlags: z.array(z.object({ issue: z.string() })),
  }),
  language: z.enum(locales),
});

/** Groq's free plan allows 8,000 tokens a minute per model; leave room for the answer. */
const MAX_PROMPT_TOKENS = 6500;
const MAX_ANSWER_TOKENS = 1000;

type ChatError = "busy" | "badRequest" | "tooLong" | "notConfigured" | "failed";

function fail(code: ChatError, status: number) {
  return Response.json({ error: code }, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * POST /api/chat — follow-up questions about one document, answered as a text stream.
 * Stateless: the browser sends the document and the conversation each time. Nothing is stored.
 */
export async function POST(request: Request) {
  // shortcut: in-memory limit is per server instance; use a shared store (Upstash) once traffic is real.
  const limit = rateLimit(`chat:${clientId(request)}`, 30, 10 * 60_000);
  if (!limit.ok) return fail("busy", 429);

  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("badRequest", 400);
  const { documentText, explanation, language } = parsed.data;

  const info = languages[language];
  const system = chatSystemPrompt({
    languageName: `${info.englishName} (${info.nativeName})`,
    documentText: documentText.normalize("NFC"),
    explanation: JSON.stringify(explanation),
    today: new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date()),
  });

  // Keep the newest messages that fit; the oldest are dropped first.
  const messages = [...parsed.data.messages];
  const size = () => estimateTokens(system + messages.map((m) => m.content).join(""));
  while (size() > MAX_PROMPT_TOKENS && messages.length > 1) messages.shift();
  if (size() > MAX_PROMPT_TOKENS) return fail("tooLong", 413);

  const { chat, analyze } = models();
  let stream;
  for (const model of chat === analyze ? [chat] : [chat, analyze]) {
    try {
      stream = await groq().chat.completions.create({
        model,
        stream: true,
        temperature: 0.3,
        reasoning_effort: "low",
        include_reasoning: false,
        max_completion_tokens: MAX_ANSWER_TOKENS,
        messages: [{ role: "system", content: system }, ...messages],
      });
      break;
    } catch (error) {
      if (isBusy(error) && model === chat && chat !== analyze) continue;
      if (isBusy(error)) return fail("busy", 429);
      logError("chat", error);
      return fail(error instanceof MissingKeyError ? "notConfigured" : "failed", 502);
    }
  }
  if (!stream) return fail("busy", 429);

  const encoder = new TextEncoder();
  const text = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          const piece = chunk.choices[0]?.delta?.content;
          if (piece) controller.enqueue(encoder.encode(piece));
        }
      } catch (error) {
        logError("chat-stream", error);
      } finally {
        controller.close();
      }
    },
    cancel() {
      stream.controller.abort();
    },
  });

  return new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Prompt-Version": CHAT_PROMPT_VERSION,
    },
  });
}
