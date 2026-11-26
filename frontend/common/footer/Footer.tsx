import { useTranslations } from "next-intl";
import { Link } from "@/shared/languages/navigation";
import { Disclaimer } from "@/frontend/common/disclaimer/Disclaimer";

export function Footer() {
  const t = useTranslations("footer");
  const links = useTranslations("footerLinks");

  return (
    // Extra bottom padding on phones leaves room for the sticky action bar.
    <footer className="mt-16 border-t border-rule pb-28 md:pb-0">
      <div className="mx-auto grid max-w-page gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <Disclaimer variant="full" className="lg:col-span-5" />

        <section aria-labelledby="footer-legal-aid" className="lg:col-span-3 lg:col-start-7">
          <h2 id="footer-legal-aid" className="font-sans text-small font-semibold">
            {t("legalAidTitle")}
          </h2>
          <p className="mt-2 text-small text-ink-muted">
            {t.rich("legalAidBody", {
              tel: (chunks) => <a href="tel:15100">{chunks}</a>,
              link: (chunks) => (
                <a href="https://nalsa.gov.in" target="_blank" rel="noopener noreferrer">
                  {chunks}
                </a>
              ),
            })}
          </p>
        </section>

        <section aria-labelledby="footer-privacy" className="lg:col-span-3 lg:col-start-10">
          <h2 id="footer-privacy" className="font-sans text-small font-semibold">
            {t("privacyTitle")}
          </h2>
          <p className="mt-2 text-small text-ink-muted">{t("privacyBody")}</p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-6 lg:col-span-12">
          <nav aria-label={links("label")} className="print:hidden">
            <ul role="list" className="flex flex-wrap gap-x-6 gap-y-2 text-small">
              <li>
                <Link href="/about">{links("about")}</Link>
              </li>
              <li>
                <Link href="/history">{links("history")}</Link>
              </li>
            </ul>
          </nav>
          <p className="text-caption text-ink-faint">{t("copyright")}</p>
        </div>
      </div>
    </footer>
  );
}
