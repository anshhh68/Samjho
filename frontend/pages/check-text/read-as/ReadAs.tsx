"use client";

import { Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import { languages, locales, type Locale } from "@/shared/languages/locales";

/**
 * "Document in a different language? Read it again as…" Reading loads the models for the
 * interface language; a Tamil notice read with a Hindi interface needs the Tamil model.
 */
export function ReadAs({
  current,
  onRead,
}: {
  current: Locale;
  onRead: (language: Locale) => void;
}) {
  const t = useTranslations("check");
  const [choice, setChoice] = useState<Locale>(current);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onRead(choice);
  };

  return (
    <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-3">
      <label className="flex flex-col text-small font-semibold">
        {t("readAsLabel")}
        <select
          value={choice}
          onChange={(event) => setChoice(event.target.value as Locale)}
          className="mt-1 min-h-12 rounded-sm border border-rule-strong bg-paper-raised px-3 text-body font-normal"
        >
          {locales.map((code) => (
            <option key={code} value={code} lang={code}>
              {languages[code].nativeName}
            </option>
          ))}
        </select>
      </label>
      <Button type="submit" variant="secondary">
        <Icon icon={Languages} />
        {t("readAsButton")}
      </Button>
    </form>
  );
}
