import { useTranslations } from "next-intl";
import { Link } from "@/shared/languages/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const t = useTranslations();

  return (
    <header className="border-b border-rule">
      <div className="mx-auto flex max-w-page items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-h-12 items-center gap-3 text-ink no-underline hover:text-ink"
        >
          {/* The seal mark: स for Samjho, in every language. */}
          <span aria-hidden className="seal size-10 font-serif text-body text-accent">
            स
          </span>
          <span className="flex flex-col">
            <span className="font-serif text-h3 leading-none font-semibold">
              {t("common.appName")}
            </span>
            <span className="mt-1 hidden text-caption leading-none text-ink-faint sm:block">
              {t("header.tagline")}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-1 print:hidden">
          <ThemeToggle />
          <LanguageSwitcher />
        </div>
      </div>
    </header>
  );
}
