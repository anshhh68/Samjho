"use client";

import { ArrowLeft, Camera, TriangleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { resetDocument } from "@/frontend/state/document-store";
import { buttonClasses } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import clsx from "clsx";
import { Link } from "@/shared/languages/navigation";
import type { QualityResult } from "@/shared/utils/text-quality";

const tips = ["tip1", "tip2", "tip3"] as const;

/** Asks for a clearer photo instead of letting the explanation guess. */
export function QualityNotice({
  quality,
  className,
}: {
  quality: QualityResult;
  className?: string;
}) {
  const t = useTranslations("check.quality");
  const locale = useLocale();
  const { issue, blocking } = quality;
  if (!issue) return null;

  const onePage = issue === "pageUnreadable";
  const pageList = new Intl.ListFormat(locale, { type: "conjunction" }).format(
    quality.pages.map(String),
  );

  return (
    <section
      aria-labelledby="quality-title"
      className={clsx("border-l-2 border-ink py-1 ps-5", className)}
    >
      <h2 id="quality-title" className="flex items-center gap-2 text-h3">
        <Icon icon={blocking ? Camera : TriangleAlert} size={24} className="shrink-0 text-accent" />
        {onePage
          ? t("pageUnreadableTitle", { count: quality.pages.length, pages: pageList })
          : t(`${issue}Title`)}
      </h2>
      <p className="mt-2 max-w-reading text-ink-muted">
        {onePage ? t("pageUnreadableBody") : blocking ? t("blockingBody") : t("lowConfidenceBody")}
      </p>

      {blocking && (
        <>
          <ul className="mt-3 max-w-reading list-disc space-y-1 ps-5 text-ink-muted">
            {tips.map((tip) => (
              <li key={tip}>{t(tip)}</li>
            ))}
          </ul>
          {onePage ? (
            // Keep the pages, so only the bad one needs to be removed and taken again.
            <Link href="/" className={buttonClasses("primary", "mt-5")}>
              <Icon icon={ArrowLeft} size={24} className="rtl:rotate-180" />
              {t("backToPages")}
            </Link>
          ) : (
            <Link
              href="/"
              onClick={() => resetDocument()}
              className={buttonClasses("primary", "mt-5")}
            >
              <Icon icon={Camera} size={24} />
              {t("retake")}
            </Link>
          )}
        </>
      )}
    </section>
  );
}
