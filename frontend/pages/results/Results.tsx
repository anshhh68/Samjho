"use client";

import { MapPin, MessageCircleQuestion, ListChecks } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { ProgressSteps } from "@/frontend/common/progress-steps/ProgressSteps";
import { explain, useDocument } from "@/frontend/state/document-store";
import { useHydrated } from "@/frontend/state/use-hydrated";
import { Icon } from "@/frontend/ui/Icon";
import type { Locale } from "@/shared/languages/locales";
import { AskQuestion } from "./ask-a-question/AskQuestion";
import { Deadlines } from "./deadlines/Deadlines";
import { FindHelp } from "./find-help/FindHelp";
import { NextSteps } from "./next-steps/NextSteps";
import { buildMarks } from "./original-document/marks";
import { OriginalDocument } from "./original-document/OriginalDocument";
import { RedFlags } from "./red-flags/RedFlags";
import { EmptyResults, ExplainError, Explaining } from "./status/ResultsStatus";
import { Toolbar } from "./toolbar/Toolbar";
import { UrgencyBanner } from "./urgency-banner/UrgencyBanner";
import { WhatItMeans } from "./what-it-means/WhatItMeans";
import { WhatThisIs } from "./what-this-is/WhatThisIs";

/** Step 3: the explanation, in the brief's order, in the language the person picks. */
export function Results() {
  const locale = useLocale() as Locale;
  const t = useTranslations("results.sections");
  const hydrated = useHydrated();
  const doc = useDocument();
  const [chosen, setChosen] = useState<Locale | null>(null);

  // Default: the interface language, or whichever explanation we already have (saved documents).
  const available = Object.keys(doc.explanations) as Locale[];
  const language: Locale =
    chosen ??
    (doc.explanations[locale] || available.length === 0 ? locale : (available[0] ?? locale));
  const analysis = doc.explanations[language];

  useEffect(() => {
    if (
      doc.confirmedText &&
      !analysis &&
      doc.explainStatus !== "loading" &&
      doc.explainStatus !== "error"
    ) {
      void explain(language);
    }
  }, [doc.confirmedText, analysis, doc.explainStatus, language]);

  const marks = useMemo(() => (analysis ? buildMarks(analysis) : null), [analysis]);

  if (!hydrated) return null;
  if (!doc.confirmedText) return <EmptyResults />;

  const changeLanguage = (next: Locale) => {
    setChosen(next);
    void explain(next);
  };

  if (!analysis || !marks) {
    return (
      <>
        <ProgressSteps current={3} />
        {doc.explainStatus === "error" && doc.explainError ? (
          <ExplainError
            code={doc.explainError}
            retryAfter={doc.explainRetryAfter}
            onRetry={() => void explain(language)}
          />
        ) : (
          <Explaining />
        )}
      </>
    );
  }

  return (
    <>
      <div className="print:hidden">
        <ProgressSteps current={3} />
      </div>
      <Toolbar analysis={analysis} language={language} onLanguageChange={changeLanguage} />

      <div className="mt-8">
        <UrgencyBanner urgency={analysis.urgency} lang={analysis.language} />
      </div>
      <WhatThisIs analysis={analysis} />
      <Deadlines analysis={analysis} anchorFor={marks.anchorFor} />
      <NextSteps analysis={analysis} />
      <WhatItMeans analysis={analysis} anchorFor={marks.anchorFor} />
      <RedFlags analysis={analysis} anchorFor={marks.anchorFor} />
      <OriginalDocument
        text={analysis.documentText}
        lang={analysis.language}
        marks={marks.marks}
        unmatched={marks.unmatched}
      />
      <FindHelp professional={analysis.recommendedProfessional} lang={analysis.language} />
      <AskQuestion key={`${language}:${analysis.documentText.length}`} analysis={analysis} />

      {/* Thumb-reach shortcuts on phones. */}
      <nav
        aria-label={t("findHelp")}
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t border-rule bg-paper pb-safe md:hidden print:hidden"
      >
        {[
          { href: "#next-steps", icon: ListChecks, label: t("nextSteps") },
          { href: "#find-help", icon: MapPin, label: t("findHelp") },
          { href: "#ask", icon: MessageCircleQuestion, label: t("ask") },
        ].map(({ href, icon, label }) => (
          <a
            key={href}
            href={href}
            className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-center text-caption font-semibold text-ink no-underline"
          >
            <Icon icon={icon} />
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}
