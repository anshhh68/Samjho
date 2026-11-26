import { Scale } from "lucide-react";
import { useTranslations } from "next-intl";
import { Icon } from "@/frontend/ui/Icon";
import clsx from "clsx";

interface DisclaimerProps {
  /** short: near the upload area. full: footer and results pages. */
  variant?: "short" | "full";
  className?: string;
}

/** Always visible, never dismissible. A quiet left rule, not a warning box. */
export function Disclaimer({ variant = "short", className }: DisclaimerProps) {
  const t = useTranslations("disclaimer");

  return (
    <aside
      aria-label={t("label")}
      className={clsx(
        "flex gap-3 border-l-2 border-rule-strong py-1 pl-4 text-ink-muted",
        className,
      )}
    >
      <Icon icon={Scale} className="mt-1 shrink-0" />
      <p className={variant === "short" ? "text-small" : "text-body"}>{t(variant)}</p>
    </aside>
  );
}
