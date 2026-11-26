import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Icon } from "@/frontend/ui/Icon";
import type { Analysis } from "@/shared/schema/analysis";
import { Section } from "../Section";
import { SeeInDocument } from "../SeeInDocument";

/** Unusual or one-sided clauses, missing information, things that need a professional. */
export function RedFlags({
  analysis,
  anchorFor,
}: {
  analysis: Analysis;
  anchorFor: Map<string, string>;
}) {
  const t = useTranslations("results");
  const lang = analysis.language;

  return (
    <Section id="red-flags" title={t("sections.redFlags")}>
      {analysis.redFlags.length === 0 ? (
        <p className="text-ink-muted">{t("redFlags.none")}</p>
      ) : (
        <ul role="list" className="space-y-6">
          {analysis.redFlags.map((flag, index) => (
            <li key={index} className="flex gap-3">
              <Icon icon={TriangleAlert} size={24} className="mt-0.5 shrink-0 text-urgent" />
              <div>
                <h3 className="font-serif text-lead font-semibold" lang={lang}>
                  <span className="hl-flag">{flag.issue}</span>
                </h3>
                <p className="mt-1" lang={lang}>
                  {flag.explanation}
                </p>
                <SeeInDocument anchor={anchorFor.get(`flag-${index}`)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}
