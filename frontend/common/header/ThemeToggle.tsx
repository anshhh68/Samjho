"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Icon } from "@/frontend/ui/Icon";
import { THEME_KEY } from "./theme-script";

function currentTheme(): "light" | "dark" {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Light / dark switch. The choice is the only thing it stores. */
export function ThemeToggle() {
  const t = useTranslations("header");
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  useEffect(() => setTheme(currentTheme()), []);

  if (!theme) return <span className="size-12" aria-hidden />;

  const next = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // Storage blocked: the switch still works until the page is closed.
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="grid size-12 cursor-pointer place-items-center rounded-sm text-ink-muted hover:bg-paper-sunk hover:text-ink"
    >
      <Icon
        icon={theme === "dark" ? Sun : Moon}
        label={next === "dark" ? t("toDark") : t("toLight")}
      />
    </button>
  );
}
