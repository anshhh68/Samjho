"use client";

import { BookmarkCheck, BookmarkPlus, Copy, MessageCircle, Printer } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { ReadAloud } from "@/frontend/common/read-aloud/ReadAloud";
import { markSaved, useDocument } from "@/frontend/state/document-store";
import { historyAvailable, saveDocument } from "@/frontend/state/history";
import { Button, buttonClasses } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import { languages, locales, type Locale } from "@/shared/languages/locales";
import type { Analysis } from "@/shared/schema/analysis";
import { summaryText } from "./summary-text";

export function Toolbar({
  analysis,
  language,
  onLanguageChange,
}: {
  analysis: Analysis;
  language: Locale;
  onLanguageChange: (language: Locale) => void;
}) {
  const t = useTranslations("results");
  const locale = useLocale();
  const doc = useDocument();
  const [copied, setCopied] = useState(false);
  const [canSave, setCanSave] = useState(false);
  useEffect(() => setCanSave(historyAvailable()), []);

  const summary = useMemo(() => {
    const labels = {
      heading: t("share.heading"),
      urgencyLabel: t("urgency.label"),
      urgency: t(`urgency.${analysis.urgency.level}`),
      deadlines: t("share.deadlines"),
      nextSteps: t("share.nextSteps"),
      noDate: t("deadlines.noDate"),
      footer: t("share.footer"),
      formatDate: (iso: string) =>
        new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
          new Date(iso),
        ),
    };
    return {
      plain: summaryText(analysis, labels),
      whatsApp: summaryText(analysis, labels, { bold: true }),
    };
  }, [analysis, locale, t]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary.plain);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked: nothing else to do; the WhatsApp button still works.
    }
  };

  const save = async () => {
    if (!doc.confirmedText) return;
    const id = doc.savedId ?? crypto.randomUUID();
    try {
      await saveDocument({
        id,
        savedAt: Date.now(),
        title: analysis.documentType,
        text: doc.confirmedText,
        explanations: doc.explanations,
        doneSteps: doc.doneSteps,
      });
      markSaved(id);
    } catch {
      setCanSave(false);
    }
  };

  return (
    <div
      role="toolbar"
      aria-label={t("toolbar.label")}
      className="mt-6 flex flex-wrap items-end gap-3 border-b border-rule pb-6 print:hidden"
    >
      <label className="flex flex-col text-small font-semibold">
        {t("toolbar.language")}
        <select
          value={language}
          onChange={(event) => onLanguageChange(event.target.value as Locale)}
          className="mt-1 min-h-12 rounded-sm border border-rule-strong bg-paper-raised px-3 text-body font-normal"
        >
          {locales.map((code) => (
            <option key={code} value={code} lang={code}>
              {languages[code].nativeName}
            </option>
          ))}
        </select>
      </label>

      <ReadAloud text={summary.plain} lang={analysis.language} />

      <a
        href={`https://wa.me/?text=${encodeURIComponent(summary.whatsApp)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClasses("secondary")}
      >
        <Icon icon={MessageCircle} />
        {t("toolbar.shareWhatsApp")}
      </a>
      <Button variant="secondary" onClick={copy}>
        <Icon icon={Copy} />
        <span aria-live="polite">{copied ? t("toolbar.copied") : t("toolbar.copy")}</span>
      </Button>
      <Button variant="secondary" onClick={() => window.print()}>
        <Icon icon={Printer} />
        {t("toolbar.print")}
      </Button>
      {canSave && (
        <Button variant="secondary" onClick={save}>
          <Icon icon={doc.savedId ? BookmarkCheck : BookmarkPlus} />
          <span aria-live="polite">{doc.savedId ? t("toolbar.saved") : t("toolbar.save")}</span>
        </Button>
      )}
    </div>
  );
}
