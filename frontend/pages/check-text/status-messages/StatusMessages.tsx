"use client";

import { useTranslations } from "next-intl";
import type { ReadingErrorCode } from "@/frontend/reading/types";
import { resetDocument } from "@/frontend/state/document-store";
import { Button, buttonClasses } from "@/frontend/ui/Button";
import { Link } from "@/shared/languages/navigation";

/** Shown after a refresh or an old link: we don't keep documents, so there's nothing to show. */
export function EmptyState() {
  const t = useTranslations("check.empty");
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

export function ErrorState({
  code,
  onRetry,
}: {
  code: ReadingErrorCode | null;
  onRetry: () => void;
}) {
  const t = useTranslations("check.error");
  return (
    <section aria-labelledby="error-title" className="mt-10 max-w-reading">
      <h1 id="error-title" className="text-h1">
        {t("title")}
      </h1>
      <p role="alert" className="mt-4 text-lead text-ink-muted">
        {t(code ?? "readingFailed")}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={onRetry}>{t("tryAgain")}</Button>
        <Link href="/" onClick={() => resetDocument()} className={buttonClasses("secondary")}>
          {t("back")}
        </Link>
      </div>
    </section>
  );
}
