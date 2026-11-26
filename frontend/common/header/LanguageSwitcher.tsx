"use client";

import { Check, ChevronDown, Languages } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";
import { languages, locales } from "@/shared/languages/locales";
import { Link, usePathname } from "@/shared/languages/navigation";
import { Icon } from "@/frontend/ui/Icon";
import clsx from "clsx";

/** Disclosure list of languages, each written in its own script. */
export function LanguageSwitcher() {
  const t = useTranslations("header");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const current = languages[locale];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-12 cursor-pointer items-center gap-2 rounded-sm px-3 text-small font-semibold text-ink hover:bg-paper-sunk"
      >
        <Icon icon={Languages} className="text-ink-muted" />
        <span className="sr-only">{t("language")}: </span>
        <span lang={current.code}>{current.nativeName}</span>
        <Icon
          icon={ChevronDown}
          className={clsx(
            "text-ink-muted transition-transform duration-(--duration-quick)",
            open && "rotate-180",
          )}
        />
      </button>

      <div
        id={listId}
        hidden={!open}
        className="absolute top-full right-0 z-40 mt-2 min-w-56 rounded-md bg-paper-raised py-2 shadow-overlay"
      >
        <p className="px-4 pt-1 pb-2 text-caption text-ink-faint">{t("chooseLanguage")}</p>
        <ul role="list">
          {locales.map((code) => {
            const language = languages[code];
            const isCurrent = code === locale;
            return (
              <li key={code}>
                <Link
                  href={pathname}
                  locale={code}
                  lang={code}
                  hrefLang={code}
                  aria-current={isCurrent ? "true" : undefined}
                  onClick={() => setOpen(false)}
                  className={clsx(
                    "flex min-h-12 items-center justify-between gap-6 px-4 text-body text-ink no-underline hover:bg-paper-sunk hover:text-ink",
                    isCurrent && "font-semibold",
                  )}
                >
                  {language.nativeName}
                  {isCurrent && <Icon icon={Check} className="text-accent" />}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
