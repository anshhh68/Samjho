"use client";

import { Copy, Send, Square } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import type { Analysis } from "@/shared/schema/analysis";
import clsx from "clsx";
import { Section } from "../Section";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = ["missDeadline", "isNormal", "whatToSay", "draftReply"] as const;
type ChatError = "busy" | "failed" | "offline";

/** Follow-up questions about this document, answered as they're written (streamed). */
export function AskQuestion({ analysis }: { analysis: Analysis }) {
  const t = useTranslations("chat");
  const tSection = useTranslations("results.sections");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const controller = useRef<AbortController | null>(null);

  const ask = async (question: string) => {
    const text = question.trim();
    if (!text || streaming) return;
    const history: Message[] = [...messages, { role: "user", content: text }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setError(null);
    setStreaming(true);
    const current = new AbortController();
    controller.current = current;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: current.signal,
        body: JSON.stringify({
          messages: history,
          documentText: analysis.documentText,
          language: analysis.language,
          explanation: {
            documentType: analysis.documentType,
            summary: analysis.summary,
            urgency: analysis.urgency,
            deadlines: analysis.deadlines.map(({ description, isoDate, relativeText }) => ({
              description,
              isoDate,
              relativeText,
            })),
            nextSteps: analysis.nextSteps.map(({ step }) => ({ step })),
            redFlags: analysis.redFlags.map(({ issue }) => ({ issue })),
          },
        }),
      });
      if (!response.ok || !response.body) {
        setError(response.status === 429 ? "busy" : "failed");
        setMessages(history.slice(0, -1));
        setInput(text);
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        setMessages((all) => {
          const last = all.at(-1);
          return last ? [...all.slice(0, -1), { ...last, content: last.content + value }] : all;
        });
      }
    } catch {
      if (!current.signal.aborted) setError(navigator.onLine ? "failed" : "offline");
    } finally {
      setStreaming(false);
      // Drop an empty answer (stopped before anything arrived).
      setMessages((all) => (all.at(-1)?.content === "" ? all.slice(0, -1) : all));
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void ask(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void ask(input);
    }
  };

  const copy = async (index: number, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2500);
    } catch {
      // Clipboard blocked; the text is still on screen to select.
    }
  };

  return (
    <Section id="ask" title={tSection("ask")} className="print:hidden">
      <p className="text-ink-muted">{t("intro")}</p>

      {messages.length > 0 && (
        <ol role="log" aria-live="polite" className="mt-6 space-y-5">
          {messages.map((message, index) => (
            <li
              key={index}
              className={clsx(
                message.role === "user"
                  ? "ms-8 rounded-md bg-accent-soft px-4 py-3"
                  : "border-l-2 border-rule-strong ps-4",
              )}
            >
              <p className="text-caption font-semibold text-ink-muted">
                {message.role === "user" ? t("you") : t("samjho")}
              </p>
              <p className="mt-1 whitespace-pre-wrap" lang={analysis.language}>
                {message.content ||
                  (streaming && index === messages.length - 1 ? t("thinking") : "")}
              </p>
              {message.role === "assistant" &&
                message.content &&
                !(streaming && index === messages.length - 1) && (
                  <Button
                    variant="quiet"
                    className="-ms-3 mt-1 min-h-10"
                    onClick={() => copy(index, message.content)}
                  >
                    <Icon icon={Copy} />
                    {copiedIndex === index ? t("copied") : t("copy")}
                  </Button>
                )}
            </li>
          ))}
        </ol>
      )}

      {messages.length === 0 && (
        <ul role="list" className="mt-6 flex flex-wrap gap-2">
          {SUGGESTIONS.map((key) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => void ask(t(`suggestions.${key}`))}
                className="min-h-12 cursor-pointer rounded-sm border border-rule-strong px-4 text-start text-small hover:border-ink hover:bg-paper-sunk"
              >
                {t(`suggestions.${key}`)}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p role="alert" className="mt-4 text-small font-semibold text-urgent">
          {t(`errors.${error}`)}
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-6">
        <label htmlFor="chat-input" className="text-small font-semibold">
          {t("label")}
        </label>
        <textarea
          id="chat-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={onKeyDown}
          rows={2}
          maxLength={2000}
          placeholder={t("placeholder")}
          dir="auto"
          className="mt-1 block field-sizing-content w-full rounded-sm border border-rule-strong bg-paper-sunk px-4 py-3 focus:border-accent"
        />
        <div className="mt-3 flex flex-wrap gap-3">
          {streaming ? (
            <Button type="button" variant="secondary" onClick={() => controller.current?.abort()}>
              <Icon icon={Square} />
              {t("stop")}
            </Button>
          ) : (
            <Button type="submit" disabled={!input.trim()}>
              <Icon icon={Send} className="rtl:-scale-x-100" />
              {t("send")}
            </Button>
          )}
          {messages.length > 0 && !streaming && (
            <Button type="button" variant="quiet" onClick={() => setMessages([])}>
              {t("clear")}
            </Button>
          )}
        </div>
      </form>
    </Section>
  );
}
