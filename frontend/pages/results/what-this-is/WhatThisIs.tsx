import { useTranslations } from "next-intl";
import type { Analysis } from "@/shared/schema/analysis";

/** The page title (document type), who sent it, the 2–3 sentence summary and references. */
export function WhatThisIs({ analysis }: { analysis: Analysis }) {
  const t = useTranslations("results");
  const lang = analysis.language;

  return (
    <section aria-labelledby="what-this-is-title" className="py-10">
      <p className="text-small font-semibold text-ink-muted">{t("sections.whatThisIs")}</p>
      <h1 id="what-this-is-title" className="mt-2 text-h1 lg:text-display" lang={lang}>
        {analysis.documentType}
      </h1>
      {analysis.issuer && (
        <p className="mt-3 text-ink-muted" lang={lang}>
          {t("whatThisIs.from", { issuer: analysis.issuer })}
        </p>
      )}
      <p className="mt-6 max-w-reading text-lead" lang={lang}>
        {analysis.summary}
      </p>

      {analysis.partiesAndRefs.length > 0 && (
        <div className="mt-8 max-w-reading">
          <h2 className="font-sans text-small font-semibold">{t("whatThisIs.refs")}</h2>
          <dl className="mt-2 divide-y divide-rule border-y border-rule" lang={lang}>
            {analysis.partiesAndRefs.map((ref, i) => (
              <div key={i} className="grid gap-1 py-2 sm:grid-cols-3 sm:gap-4">
                <dt className="text-small text-ink-muted">{ref.label}</dt>
                <dd className="text-small sm:col-span-2">{ref.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {analysis.confidence !== "high" && (
        <p className="mt-6 max-w-reading border-l-2 border-ink py-1 ps-4 text-small">
          {analysis.confidence === "low"
            ? t("whatThisIs.confidenceLow")
            : t("whatThisIs.confidenceMedium")}
          {analysis.ocrQualityNote && (
            <span className="mt-1 block text-ink-muted" lang={lang}>
              {analysis.ocrQualityNote}
            </span>
          )}
        </p>
      )}
      <p className="mt-6 max-w-reading text-caption text-ink-faint">{t("whatThisIs.aiNote")}</p>
    </section>
  );
}
