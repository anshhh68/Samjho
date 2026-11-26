"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button, buttonClasses } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import { Link } from "@/shared/languages/navigation";
import type { AnalyzeErrorCode } from "@/shared/schema/analysis";
import clsx from "clsx";

const STEPS = ["s1", "s2", "s3", "s4"] as const;

/** While the explanation is written: plain sentences, revealed one by one. */
export function Explaining() {
  const t = useTranslations("results.explaining");
  const [shown, setShown] = useState(1);

  useEffect(() => {
    const timer = setInterval(() => setShown((n) => Math.min(n + 1, STEPS.length)), 3500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section aria-labelledby="explaining-title" className="max-w-reading py-12">
      <h1 id="explaining-title" className="text-h1">
        {t("title")}
      </h1>
      <p className="mt-4 text-lead text-ink-muted">{t("body")}</p>
      <ol role="list" aria-live="polite" className="mt-8 space-y-3">
        {STEPS.slice(0, shown).map((step, index) => {
          const finished = index < shown - 1;
          return (
            <li
              key={step}
              className={clsx(
                "flex items-center gap-3 motion-safe:animate-[fade-in_var(--duration-slow)_var(--ease-out-soft)]",
                finished ? "text-ink-muted" : "font-semibold",
              )}
            >
              <span
                aria-hidden
                className={clsx(
                  "grid size-6 shrink-0 place-items-center rounded-full border",
                  finished
                    ? "border-accent bg-accent text-on-accent transition-colors duration-(--duration-calm)"
                    : "step-spinner",
                )}
              >
                {finished && (
                  <Icon
                    icon={Check}
                    className="size-4 animate-[pop-in_var(--duration-calm)_var(--ease-out-soft)]"
                  />
                )}
              </span>
              <span className={finished ? undefined : "breathe"}>{t(step)}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function EmptyResults() {
  const t = useTranslations("results.empty");
  return (
    <section className="max-w-reading py-12">
      <h1 className="text-h1">{t("title")}</h1>
      <p className="mt-4 text-lead text-ink-muted">{t("body")}</p>
      <Link href="/" className={buttonClasses("primary", "mt-8")}>
        {t("action")}
      </Link>
    </section>
  );
}

export function ExplainError({
  code,
  retryAfter,
  onRetry,
}: {
  code: AnalyzeErrorCode;
  retryAfter: number | null;
  onRetry: () => void;
}) {
  const t = useTranslations("results.errors");
  return (
    <section aria-labelledby="explain-error-title" className="max-w-reading py-12">
      <h1 id="explain-error-title" className="text-h1">
        {t("title")}
      </h1>
      <p role="alert" className="mt-4 text-lead text-ink-muted">
        {code === "busy" ? t("busy", { seconds: retryAfter ?? 30 }) : t(code)}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        {code !== "notConfigured" && code !== "unreadable" && (
          <Button onClick={onRetry}>{t("tryAgain")}</Button>
        )}
        <Link href="/check" className={buttonClasses("secondary")}>
          {t("back")}
        </Link>
      </div>
    </section>
  );
}
