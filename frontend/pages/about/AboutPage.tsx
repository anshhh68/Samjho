import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Disclaimer } from "@/frontend/common/disclaimer/Disclaimer";
import { locales } from "@/shared/languages/locales";
import { resolveLocale } from "@/shared/languages/server";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "about" });
  return {
    title: t("metaTitle"),
    alternates: {
      canonical: `/${locale}/about`,
      languages: Object.fromEntries(locales.map((code) => [code, `/${code}/about`])),
    },
  };
}

const PRIVACY = ["privacy1", "privacy2", "privacy3", "privacy4"] as const;
const LIMITS = ["limits1", "limits2", "limits3", "limits4"] as const;

/** yoursite.com/en/about — what Samjho is, how documents are handled, and its limits. */
export default async function AboutPage({ params }: Props) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "about" });
  const faq = await getTranslations({ locale, namespace: "home.faq" });

  return (
    <div className="mx-auto max-w-page px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-h1 lg:text-display">{t("title")}</h1>
      <p className="mt-6 max-w-reading text-lead text-ink-muted">{t("intro")}</p>

      {[
        { id: "privacy", title: t("privacyTitle"), items: PRIVACY.map((key) => t(key)) },
        { id: "limits", title: t("limitsTitle"), items: LIMITS.map((key) => t(key)) },
      ].map((section) => (
        <section
          key={section.id}
          id={section.id}
          aria-labelledby={`${section.id}-title`}
          className="mt-12 grid gap-4 border-t border-rule pt-10 lg:grid-cols-12 lg:gap-12"
        >
          <h2 id={`${section.id}-title`} className="text-h3 lg:col-span-3">
            {section.title}
          </h2>
          <ul className="max-w-reading list-disc space-y-3 ps-5 lg:col-span-9">
            {section.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}

      <section
        id="legal-aid"
        aria-labelledby="legal-aid-title"
        className="mt-12 grid gap-4 border-t border-rule pt-10 lg:grid-cols-12 lg:gap-12"
      >
        <h2 id="legal-aid-title" className="text-h3 lg:col-span-3">
          {t("aidTitle")}
        </h2>
        <div className="max-w-reading lg:col-span-9">
          <p>{faq.rich("freeHelp.a", { tel: (chunks) => <a href="tel:15100">{chunks}</a> })}</p>
          <p className="mt-3">
            <a href="https://nalsa.gov.in" target="_blank" rel="noopener noreferrer">
              nalsa.gov.in
            </a>
          </p>
        </div>
      </section>

      <Disclaimer variant="full" className="mt-12 max-w-reading" />
    </div>
  );
}
