import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/shared/languages/server";
import { History } from "./History";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "history" });
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

/** yoursite.com/en/history — documents saved in this browser only. */
export default async function HistoryPage({ params }: Props) {
  await resolveLocale(params);
  return (
    <div className="mx-auto max-w-page px-4 pb-16 sm:px-6 lg:px-8">
      <History />
    </div>
  );
}
