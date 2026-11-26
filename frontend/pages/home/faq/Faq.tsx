import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { Icon } from "@/frontend/ui/Icon";

const questions = ["advice", "stored", "documents", "freeHelp"] as const;

export function Faq() {
  const t = useTranslations("home.faq");

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="grid gap-8 border-t border-rule py-16 lg:grid-cols-12 lg:gap-12"
    >
      <h2 id="faq-title" className="text-h2 lg:col-span-4">
        {t("title")}
      </h2>

      <div className="border-t border-rule lg:col-span-8 lg:border-t-0">
        {questions.map((key) => (
          <details key={key} className="group border-b border-rule">
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 font-serif text-lead font-semibold [&::-webkit-details-marker]:hidden">
              {t(`${key}.q`)}
              <Icon
                icon={Plus}
                size={24}
                className="shrink-0 text-accent transition-transform duration-(--duration-calm) group-open:rotate-45"
              />
            </summary>
            <p className="max-w-reading pb-6 text-ink-muted">
              {t.rich(`${key}.a`, { tel: (chunks) => <a href="tel:15100">{chunks}</a> })}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
