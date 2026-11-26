import { useTranslations } from "next-intl";

const steps = ["step1", "step2", "step3"] as const;

export function HowItWorks() {
  const t = useTranslations("home.howItWorks");

  return (
    <section aria-labelledby="how-title" className="border-t border-rule py-16">
      <h2 id="how-title" className="text-h2">
        {t("title")}
      </h2>

      <ol
        role="list"
        className="mt-10 grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-rule rtl:md:divide-x-reverse"
      >
        {steps.map((step, index) => (
          <li key={step} className="md:px-8 md:first:ps-0 md:last:pe-0">
            <span aria-hidden className="block font-serif text-display font-medium text-accent">
              {index + 1}
            </span>
            <h3 className="mt-3 text-h3">{t(`${step}.title`)}</h3>
            <p className="mt-2 text-ink-muted">{t(`${step}.body`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
