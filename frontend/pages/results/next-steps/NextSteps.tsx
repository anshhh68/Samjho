"use client";

import { useTranslations } from "next-intl";
import { Disclaimer } from "@/frontend/common/disclaimer/Disclaimer";
import { toggleStep, useDocument } from "@/frontend/state/document-store";
import type { Analysis } from "@/shared/schema/analysis";
import clsx from "clsx";
import { Section } from "../Section";

/** Numbered steps the person can tick off. The disclaimer sits right above, as the brief asks. */
export function NextSteps({ analysis }: { analysis: Analysis }) {
  const t = useTranslations("results");
  const { doneSteps } = useDocument();
  const lang = analysis.language;
  const keyFor = (index: number) => `${lang}:${index}`;
  const done = analysis.nextSteps.filter((_, i) => doneSteps[keyFor(i)]).length;

  return (
    <Section id="next-steps" title={t("sections.nextSteps")}>
      <Disclaimer variant="full" className="mb-6" />
      <ol role="list" className="space-y-2">
        {analysis.nextSteps.map((step, index) => {
          const checked = Boolean(doneSteps[keyFor(index)]);
          return (
            <li key={index}>
              <label className="flex min-h-12 cursor-pointer items-start gap-4 rounded-sm py-2 hover:bg-paper-sunk">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleStep(keyFor(index))}
                  className="mt-1 size-6 shrink-0 cursor-pointer accent-accent"
                />
                <span lang={lang}>
                  <span
                    className={clsx(
                      "block font-semibold",
                      checked && "text-ink-muted line-through decoration-1",
                    )}
                  >
                    {index + 1}. {step.step}
                  </span>
                  <span className="block text-ink-muted">{step.why}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ol>
      <p aria-live="polite" className="mt-4 text-small text-ink-faint print:hidden">
        {t("nextSteps.progress", { done, total: analysis.nextSteps.length })}
      </p>
    </Section>
  );
}
