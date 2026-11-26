import { CalendarPlus } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import type { Analysis } from "@/shared/schema/analysis";
import { daysUntil } from "@/shared/utils/dates";
import { buildIcs } from "@/shared/utils/ics";
import clsx from "clsx";
import { download } from "../download";
import { Section } from "../Section";
import { SeeInDocument } from "../SeeInDocument";

type Deadline = Analysis["deadlines"][number];

function formatDate(iso: string, locale: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1));
}

/** Dated deadlines first, soonest first; then limits like "within 30 days". */
function sorted(deadlines: Deadline[]) {
  return deadlines
    .map((deadline, index) => ({ deadline, index }))
    .sort((a, b) => {
      if (a.deadline.isoDate && b.deadline.isoDate)
        return a.deadline.isoDate.localeCompare(b.deadline.isoDate);
      return a.deadline.isoDate ? -1 : b.deadline.isoDate ? 1 : 0;
    });
}

export function Deadlines({
  analysis,
  anchorFor,
}: {
  analysis: Analysis;
  anchorFor: Map<string, string>;
}) {
  const t = useTranslations("results");
  const locale = useLocale();
  const lang = analysis.language;
  const dated = analysis.deadlines.filter((d) => d.isoDate);

  const addToCalendar = () =>
    download(
      "samjho-deadlines.ics",
      buildIcs(
        dated.map((d) => ({
          date: d.isoDate ?? "",
          title: d.description,
          description: `${d.consequence}\n\n${t("share.footer")}`,
        })),
      ),
      "text/calendar",
    );

  return (
    <Section id="deadlines" title={t("sections.deadlines")}>
      {analysis.deadlines.length === 0 ? (
        <p className="text-ink-muted">{t("deadlines.none")}</p>
      ) : (
        <>
          <ol role="list" className="relative space-y-8 border-s border-rule-strong ps-6">
            {sorted(analysis.deadlines).map(({ deadline, index }) => {
              const days = deadline.isoDate ? daysUntil(deadline.isoDate) : null;
              const passed = days !== null && days < 0;
              return (
                <li key={index} className="relative">
                  <span
                    aria-hidden
                    className={clsx(
                      "absolute -start-[1.85rem] top-1.5 size-3 rounded-full border-2 border-paper",
                      passed ? "bg-ink-faint" : "bg-deadline",
                    )}
                  />
                  <p className="font-serif text-lead font-semibold">
                    {deadline.isoDate
                      ? formatDate(deadline.isoDate, locale)
                      : t("deadlines.noDate")}
                  </p>
                  {days !== null && (
                    <p
                      className={clsx(
                        "mt-1 inline-block rounded-xs px-2 text-small font-semibold",
                        passed ? "bg-paper-sunk text-ink-muted" : "bg-deadline-soft text-deadline",
                      )}
                    >
                      {passed
                        ? t("deadlines.passed", { count: -days })
                        : t("deadlines.daysLeft", { count: days })}
                    </p>
                  )}
                  <p className="mt-2 font-semibold" lang={lang}>
                    {deadline.description}
                  </p>
                  {deadline.relativeText && (
                    <p className="text-deadline" lang={lang}>
                      {deadline.relativeText}
                    </p>
                  )}
                  <p className="mt-1 text-ink-muted" lang={lang}>
                    {deadline.consequence}
                  </p>
                  <SeeInDocument anchor={anchorFor.get(`deadline-${index}`)} />
                </li>
              );
            })}
          </ol>
          {dated.length > 0 && (
            <Button variant="secondary" className="mt-8 print:hidden" onClick={addToCalendar}>
              <Icon icon={CalendarPlus} />
              {t("deadlines.addAll")}
            </Button>
          )}
        </>
      )}
    </Section>
  );
}
