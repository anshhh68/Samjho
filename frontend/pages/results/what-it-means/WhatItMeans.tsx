import { useTranslations } from "next-intl";
import type { Analysis } from "@/shared/schema/analysis";
import { Section } from "../Section";
import { SeeInDocument } from "../SeeInDocument";

/** Key points (obligations, rights) and every amount of money, each linked to its source. */
export function WhatItMeans({
  analysis,
  anchorFor,
}: {
  analysis: Analysis;
  anchorFor: Map<string, string>;
}) {
  const t = useTranslations("results");
  const lang = analysis.language;

  return (
    <Section id="what-it-means" title={t("sections.whatItMeans")}>
      <ul role="list" className="space-y-6">
        {analysis.keyPoints.map((point, index) => (
          <li key={index}>
            <h3 className="font-serif text-lead font-semibold" lang={lang}>
              {point.title}
            </h3>
            <p className="mt-1" lang={lang}>
              {point.explanation}
            </p>
            <SeeInDocument anchor={anchorFor.get(`key-${index}`)} />
          </li>
        ))}
      </ul>

      {analysis.amounts.length > 0 && (
        <div className="mt-10">
          <h3 className="font-sans text-small font-semibold">{t("whatItMeans.amounts")}</h3>
          <dl className="mt-2 divide-y divide-rule border-y border-rule" lang={lang}>
            {analysis.amounts.map((amount, index) => (
              <div
                key={index}
                className="flex flex-wrap items-baseline justify-between gap-x-6 py-3"
              >
                <dt className="text-ink-muted">{amount.label}</dt>
                <dd className="font-semibold tabular-nums">{amount.value}</dd>
                <dd className="w-full">
                  <SeeInDocument anchor={anchorFor.get(`amount-${index}`)} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </Section>
  );
}
