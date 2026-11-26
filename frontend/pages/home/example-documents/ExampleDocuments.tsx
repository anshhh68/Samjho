"use client";

import { ArrowRight, Gavel, House, Landmark, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import type { SampleKey } from "@/fixtures/samples";
import { loadSample } from "@/frontend/state/document-store";
import { Icon } from "@/frontend/ui/Icon";
import { useRouter } from "@/shared/languages/navigation";

const examples: { key: SampleKey; icon: LucideIcon }[] = [
  { key: "rent", icon: House },
  { key: "bank", icon: Landmark },
  { key: "summons", icon: Gavel },
];

/** Made-up sample documents people can try without their own (fixtures/samples.ts). */
export function ExampleDocuments() {
  const t = useTranslations("home.examples");
  const router = useRouter();

  // Load the check page ahead of the click, so opening a sample is instant.
  useEffect(() => router.prefetch("/check"), [router]);

  const open = (key: SampleKey) => {
    loadSample(key);
    router.push("/check");
  };

  return (
    <section aria-labelledby="examples-title">
      <h2 id="examples-title" className="font-sans text-small font-semibold">
        {t("title")}
      </h2>

      <ul role="list" className="mt-4 divide-y divide-rule border-y border-rule">
        {examples.map(({ key, icon }) => (
          <li key={key}>
            <button
              type="button"
              onClick={() => open(key)}
              className="group flex min-h-16 w-full cursor-pointer items-center gap-4 px-2 py-4 text-start hover:bg-paper-sunk"
            >
              <Icon icon={icon} size={24} className="shrink-0 text-ink-faint" />
              <span className="flex-1">
                <span className="block font-serif text-lead font-semibold">
                  {t(`${key}.title`)}
                </span>
                <span className="block text-small text-ink-faint">{t(`${key}.meta`)}</span>
              </span>
              <Icon
                icon={ArrowRight}
                className="shrink-0 text-accent transition-transform duration-(--duration-quick) group-hover:translate-x-1 rtl:rotate-180"
              />
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-caption text-ink-faint">{t("note")}</p>
    </section>
  );
}
