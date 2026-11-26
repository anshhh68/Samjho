"use client";

import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReadingProgress } from "@/frontend/reading/read-document";
import { resetDocument } from "@/frontend/state/document-store";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import { useRouter } from "@/shared/languages/navigation";

/** "Reading your document…" with the page and a scanning line, written like a person talking. */
export function ReadingState({ progress }: { progress: ReadingProgress | null }) {
  const t = useTranslations("check.reading");
  const router = useRouter();
  const page = progress?.page ?? 1;

  const status =
    progress?.stage === "reading"
      ? t("page", { page })
      : progress?.engine === "pdf-text"
        ? t("fromPdf", { page })
        : t("preparing", { page });

  const stop = () => {
    resetDocument(); // also cancels the reading
    router.push("/");
  };

  return (
    <section
      aria-labelledby="reading-title"
      className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-12"
    >
      <div className="mx-auto w-full max-w-72 lg:col-span-4 lg:max-w-none">
        <div className="relative grid aspect-3/4 place-items-center overflow-hidden rounded-md bg-paper-raised shadow-sheet">
          {progress?.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={progress.imageUrl} alt="" className="size-full object-contain p-3" />
          ) : (
            <Icon icon={FileText} size={32} className="text-ink-faint" />
          )}
          <div aria-hidden className="scan-line" />
        </div>
      </div>

      <div className="lg:col-span-7 lg:col-start-6 lg:pt-10">
        <h1 id="reading-title" className="text-h1">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-reading text-lead text-ink-muted">{t("device")}</p>
        <p className="mt-2 text-small text-ink-faint">{t("firstTime")}</p>

        <p role="status" className="mt-10 text-body font-semibold">
          {status}
        </p>
        <div className="mt-3 h-1 max-w-reading overflow-hidden rounded-xs bg-rule">
          <div
            className="h-full bg-accent transition-[width] duration-(--duration-calm)"
            style={{ width: `${Math.round((progress?.fraction ?? 0) * 100)}%` }}
          />
        </div>

        <Button variant="secondary" className="mt-10" onClick={stop}>
          {t("stop")}
        </Button>
      </div>
    </section>
  );
}
