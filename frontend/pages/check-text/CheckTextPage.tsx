import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { resolveLocale } from "@/shared/languages/server";
import { CheckText } from "./CheckText";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "check" });
  // Never index: the page only ever shows the visitor's own document.
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

/** yoursite.com/en/check — step 2: read the pages on the device, then let the person check the text. */
export default async function CheckTextPage({ params }: Props) {
  await resolveLocale(params);

  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-16 sm:px-6 lg:px-8">
      <CheckText />
    </div>
  );
}
