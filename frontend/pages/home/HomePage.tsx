import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Disclaimer } from "@/frontend/common/disclaimer/Disclaimer";
import { MobileActionBar } from "@/frontend/common/mobile-action-bar/MobileActionBar";
import { locales } from "@/shared/languages/locales";
import { resolveLocale } from "@/shared/languages/server";
import { ExampleDocuments } from "./example-documents/ExampleDocuments";
import { Faq } from "./faq/Faq";
import { HowItWorks } from "./how-it-works/HowItWorks";
import { UploadArea } from "./upload-area/UploadArea";

type Props = { params: Promise<{ locale: string }> };

/** Tells search engines this page's own address and its other-language versions. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(locales.map((code) => [code, `/${code}`])),
    },
  };
}

/** yoursite.com/en: the home page is the tool itself. */
export default async function HomePage({ params }: Props) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "home" });

  return (
    <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
      <section
        aria-labelledby="home-title"
        className="grid gap-12 pt-10 pb-16 lg:grid-cols-12 lg:gap-x-12 lg:pt-16 lg:pb-20"
      >
        <div className="lg:col-span-7">
          <p className="text-small text-ink-muted">{t("eyebrow")}</p>
          <h1 id="home-title" className="mt-4 text-h1 font-medium lg:text-display">
            {t.rich("headline", {
              underline: (chunks) => <span className="ink-underline">{chunks}</span>,
            })}
          </h1>
          <p className="mt-6 max-w-reading text-lead text-ink-muted">{t("lead")}</p>

          <UploadArea className="mt-10" />
          <Disclaimer className="mt-6" />
        </div>

        <aside className="lg:col-span-4 lg:col-start-9 lg:pt-44">
          <ExampleDocuments />
        </aside>
      </section>

      <HowItWorks />
      <Faq />
      <MobileActionBar />
    </div>
  );
}
