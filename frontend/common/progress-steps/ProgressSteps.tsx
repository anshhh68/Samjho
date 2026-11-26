import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { Icon } from "@/frontend/ui/Icon";
import clsx from "clsx";

const steps = ["add", "check", "explain"] as const;

/** Upload → Check the text → Explanation. `current` is 1, 2 or 3. */
export function ProgressSteps({ current }: { current: 1 | 2 | 3 }) {
  const t = useTranslations("progress");

  return (
    <nav aria-label={t("label")}>
      <ol role="list" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-small">
        {steps.map((step, index) => {
          const number = index + 1;
          const done = number < current;
          const active = number === current;
          return (
            <li key={step} className="flex items-center gap-3">
              {index > 0 && <span aria-hidden className="h-px w-6 bg-rule-strong sm:w-10" />}
              <span
                aria-current={active ? "step" : undefined}
                className={clsx(
                  "flex items-center gap-2",
                  active ? "font-semibold text-ink" : "text-ink-faint",
                )}
              >
                <span
                  aria-hidden
                  className={clsx(
                    "grid size-7 place-items-center rounded-full border text-caption",
                    done && "border-accent bg-accent text-on-accent",
                    active && "border-ink text-ink",
                    !done && !active && "border-rule-strong",
                  )}
                >
                  {done ? <Icon icon={Check} size={20} className="size-4" /> : number}
                </span>
                {/* On phones only the current step is named; the others show just their number. */}
                <span className={active ? undefined : "sr-only sm:not-sr-only"}>{t(step)}</span>
                {done && <span className="sr-only">{t("doneSuffix")}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
