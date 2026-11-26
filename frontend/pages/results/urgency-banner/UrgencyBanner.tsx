import { MapPin, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonClasses } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import type { Analysis } from "@/shared/schema/analysis";
import clsx from "clsx";

/**
 * Urgent papers (summons, eviction, a deadline within 7 days) get a stamp and a clear
 * "talk to someone today" banner. Everything else gets one quiet line.
 */
export function UrgencyBanner({ urgency, lang }: { urgency: Analysis["urgency"]; lang: string }) {
  const t = useTranslations("results.urgency");

  if (urgency.level !== "urgent") {
    return (
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-l-2 border-rule-strong py-1 ps-4 text-ink-muted">
        <span className="text-small font-semibold text-ink">
          {t("label")}:{" "}
          <span className={clsx(urgency.level === "high" && "text-urgent")}>
            {t(urgency.level)}
          </span>
        </span>
        <span lang={lang}>{urgency.reason}</span>
      </p>
    );
  }

  return (
    <section
      aria-labelledby="urgent-title"
      className="flex flex-col gap-6 rounded-md border border-urgent bg-urgent-soft p-6 sm:flex-row sm:items-center sm:p-8"
    >
      <span
        aria-hidden
        className="seal size-24 shrink-0 -rotate-6 self-start bg-urgent-soft px-2 text-center font-serif text-small font-semibold text-urgent sm:self-center"
      >
        {t("stamp")}
      </span>
      <div>
        <h2 id="urgent-title" className="text-h3 text-urgent">
          <span className="sr-only">
            {t("label")}: {t("urgent")}.{" "}
          </span>
          {t("urgentTitle")}
        </h2>
        <p className="mt-2 font-semibold" lang={lang}>
          {urgency.reason}
        </p>
        <p className="mt-2 text-ink-muted">{t("urgentBody")}</p>
        <div className="mt-5 flex flex-wrap gap-3 print:hidden">
          <a href="tel:15100" className={buttonClasses("primary")}>
            <Icon icon={Phone} />
            {t("callAid")}
          </a>
          <a href="#find-help" className={buttonClasses("secondary")}>
            <Icon icon={MapPin} />
            {t("findHelp")}
          </a>
        </div>
      </div>
    </section>
  );
}
