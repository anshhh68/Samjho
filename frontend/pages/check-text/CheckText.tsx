"use client";

import { RefreshCw } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { ProgressSteps } from "@/frontend/common/progress-steps/ProgressSteps";
import { setText, startReading, useDocument } from "@/frontend/state/document-store";
import { useHydrated } from "@/frontend/state/use-hydrated";
import type { Locale } from "@/shared/languages/locales";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import { detectScripts } from "@/shared/utils/detect-script";
import { assessTextQuality } from "@/shared/utils/text-quality";
import { ConfirmBar } from "./confirm/ConfirmBar";
import { PageImages, PageStrip } from "./page-images/PageImages";
import { QualityNotice } from "./quality-notice/QualityNotice";
import { ReadAs } from "./read-as/ReadAs";
import { ReadingState } from "./reading-state/ReadingState";
import { EmptyState, ErrorState } from "./status-messages/StatusMessages";

/** Step 2: reads the pages (if needed), then shows the editable text next to the photos. */
export function CheckText() {
  const t = useTranslations("check");
  const tScripts = useTranslations("scripts");
  const locale = useLocale() as Locale;
  const hydrated = useHydrated();
  const doc = useDocument();
  // The document's likely language: picks the reading models (interface language by default).
  const [readLanguage, setReadLanguage] = useState<Locale>(locale);

  // Start reading as soon as we arrive with pages that haven't been read.
  useEffect(() => {
    if (doc.status === "idle" && doc.inputs.length > 0) {
      void startReading({ language: readLanguage });
    }
  }, [doc.status, doc.inputs.length, readLanguage]);

  const lowestConfidence = useMemo(() => {
    const values = doc.pages.map((page) => page.confidence).filter((c): c is number => c !== null);
    return values.length ? Math.min(...values) : null;
  }, [doc.pages]);

  const quality = useMemo(
    () => assessTextQuality(doc.text, lowestConfidence),
    [doc.text, lowestConfidence],
  );

  const languages = useMemo(() => {
    const names = detectScripts(doc.text).map(({ script }) => tScripts(script));
    return names.length ? new Intl.ListFormat(locale, { type: "conjunction" }).format(names) : null;
  }, [doc.text, locale, tScripts]);

  if (!hydrated) return null;

  if (doc.inputs.length === 0 && !doc.sample) {
    return <EmptyState />;
  }

  if (doc.status === "error") {
    return (
      <>
        <ProgressSteps current={2} />
        <ErrorState
          code={doc.error}
          onRetry={() => void startReading({ language: readLanguage })}
        />
      </>
    );
  }

  if (doc.status !== "done") {
    return (
      <>
        <ProgressSteps current={2} />
        <ReadingState progress={doc.progress} />
      </>
    );
  }

  const sources = [...new Set(doc.pages.map((page) => page.source))];
  const hasPdfText = sources.includes("pdf-text");

  return (
    <>
      <ProgressSteps current={2} />

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12">
        <aside className="hidden lg:col-span-5 lg:block">
          <PageImages pages={doc.pages} isSample={Boolean(doc.sample)} />
        </aside>

        <section aria-labelledby="check-title" className="lg:col-span-7">
          <h1 id="check-title" className="text-h1">
            {t("title")}
          </h1>
          <p className="mt-4 max-w-reading text-lead text-ink-muted">
            {doc.sample ? t("sampleIntro") : t("intro")}
          </p>

          <p className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-small text-ink-faint">
            {languages && <span>{t("language", { languages })}</span>}
            {!doc.sample && <span>{t("pageCount", { count: doc.pages.length })}</span>}
            {sources.map((source) => (
              <span key={source}>{t(`source.${source}`)}</span>
            ))}
          </p>

          <div className="mt-6 lg:hidden">
            <PageStrip pages={doc.pages} isSample={Boolean(doc.sample)} />
          </div>
          {doc.truncated && <p className="mt-6 text-small text-ink-muted">{t("truncated")}</p>}

          <QualityNotice quality={quality} className="mt-8" />

          <label htmlFor="document-text" className="mt-8 block text-small font-semibold">
            {t("textLabel")}
          </label>
          <textarea
            id="document-text"
            value={doc.text}
            onChange={(event) => setText(event.target.value)}
            dir="auto"
            spellCheck={false}
            className="mt-2 block field-sizing-content min-h-96 w-full rounded-sm border border-rule-strong bg-paper-sunk px-4 py-3 text-body text-ink focus:border-accent"
          />

          {hasPdfText && (
            <Button
              variant="quiet"
              className="-ms-3 mt-2"
              onClick={() => void startReading({ forceOcr: true, language: readLanguage })}
            >
              <Icon icon={RefreshCw} />
              {t("readAgain")}
            </Button>
          )}

          {doc.inputs.length > 0 && (
            <ReadAs
              current={readLanguage}
              onRead={(language) => {
                setReadLanguage(language);
                void startReading({ language });
              }}
            />
          )}

          <ConfirmBar blocked={quality.blocking} />
        </section>
      </div>
    </>
  );
}
