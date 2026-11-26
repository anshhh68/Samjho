"use client";

import { FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReadPage } from "@/frontend/reading/types";
import { Icon } from "@/frontend/ui/Icon";

interface Props {
  pages: ReadPage[];
  isSample: boolean;
}

function SampleCard() {
  const t = useTranslations("check");
  return (
    <div className="rounded-md bg-paper-raised p-6 shadow-sheet">
      <Icon icon={FileText} size={32} className="text-ink-faint" />
      <p className="mt-3 font-serif text-lead font-semibold">{t("sampleCard")}</p>
      <p className="mt-1 text-small text-ink-muted">{t("sampleCardNote")}</p>
    </div>
  );
}

/** Desktop: the pages stacked beside the text, so the person can compare line by line. */
export function PageImages({ pages, isSample }: Props) {
  const t = useTranslations("check");
  if (isSample) return <SampleCard />;

  return (
    <div className="sticky top-6">
      <h2 className="font-sans text-small font-semibold">{t("yourPages")}</h2>
      <ol role="list" className="mt-3 max-h-[calc(100dvh-6rem)] space-y-4 overflow-y-auto pe-2">
        {pages.map((page) =>
          page.imageUrl ? (
            <li key={page.number}>
              <figure>
                <a
                  href={page.imageUrl}
                  target="_blank"
                  rel="noopener"
                  aria-label={t("openPage", { number: page.number })}
                  className="block rounded-md bg-paper-raised p-2 shadow-sheet"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={page.imageUrl} alt="" className="w-full rounded-xs" />
                </a>
                <figcaption className="mt-1 text-caption text-ink-faint">
                  {t("pageLabel", { number: page.number })}
                </figcaption>
              </figure>
            </li>
          ) : null,
        )}
      </ol>
    </div>
  );
}

/** Phones: a sideways-scrolling strip of the pages above the text. */
export function PageStrip({ pages, isSample }: Props) {
  const t = useTranslations("check");
  if (isSample) return <SampleCard />;

  return (
    <ol
      role="list"
      aria-label={t("yourPages")}
      className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2"
    >
      {pages.map((page) =>
        page.imageUrl ? (
          <li key={page.number} className="w-28 shrink-0">
            <a
              href={page.imageUrl}
              target="_blank"
              rel="noopener"
              aria-label={t("openPage", { number: page.number })}
              className="block rounded-sm bg-paper-raised p-1 shadow-sheet"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={page.imageUrl}
                alt=""
                className="aspect-3/4 w-full rounded-xs object-cover object-top"
              />
            </a>
          </li>
        ) : null,
      )}
    </ol>
  );
}
