"use client";

import { ExternalLink, Landmark, MapPin, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { buttonClasses } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import type { Analysis } from "@/shared/schema/analysis";
import { Section } from "../Section";

/**
 * A Google Maps search link. It needs no API key and no billing: Maps runs the search on the
 * person's own phone, near where they are, and shows ratings, hours and directions itself.
 */
function mapsSearch(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Free legal aid always comes first, then the right kind of professional for this document. */
export function FindHelp({
  professional,
  lang,
}: {
  professional: Analysis["recommendedProfessional"];
  lang: string;
}) {
  const t = useTranslations("help");
  const tSection = useTranslations("results.sections");
  const [place, setPlace] = useState("");
  const near = place.trim() ? `near ${place.trim()}` : "near me";
  const query = `${professional.searchQuery} ${near}`;

  return (
    <Section id="find-help" title={tSection("findHelp")} wide>
      <div className="grid gap-6 lg:grid-cols-2">
        <section
          aria-labelledby="legal-aid-title"
          className="rounded-md border border-accent bg-accent-soft p-6"
        >
          <h3 id="legal-aid-title" className="flex items-center gap-2 text-h3">
            <Icon icon={Landmark} size={24} className="text-accent" />
            {t("legalAidTitle")}
          </h3>
          <p className="mt-3 text-small">{t("legalAidBody")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href="tel:15100" className={buttonClasses("primary")}>
              <Icon icon={Phone} />
              {t("call")}
            </a>
            <a
              href={mapsSearch(`District Legal Services Authority ${near}`)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("secondary")}
            >
              <Icon icon={MapPin} />
              {t("dlsa")}
            </a>
          </div>
          <p className="mt-4 text-small">
            <a href="https://nalsa.gov.in" target="_blank" rel="noopener noreferrer">
              nalsa.gov.in
            </a>
          </p>
        </section>

        <section
          aria-labelledby="professional-title"
          className="rounded-md bg-paper-raised p-6 shadow-sheet"
        >
          <h3 id="professional-title" className="text-h3">
            {t("professionalTitle")}
          </h3>
          <p className="mt-3 font-serif text-lead font-semibold" lang={lang}>
            {professional.type}
          </p>
          <p className="mt-1 text-small text-ink-muted" lang={lang}>
            {professional.why}
          </p>

          <label htmlFor="help-place" className="mt-5 block text-small font-semibold">
            {t("placeLabel")}
          </label>
          <input
            id="help-place"
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            autoComplete="address-level2"
            aria-describedby="help-place-hint"
            className="mt-1 block min-h-12 w-full rounded-sm border border-rule-strong bg-paper-sunk px-3"
          />
          <p id="help-place-hint" className="mt-1 text-caption text-ink-faint">
            {t("placeHint")}
          </p>

          <a
            href={mapsSearch(query)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses("primary", "mt-5 print:hidden")}
          >
            <Icon icon={ExternalLink} />
            {t("search")}
          </a>
          <p className="mt-2 text-caption text-ink-faint">{t("searchFor", { query })}</p>
        </section>
      </div>

      <p className="mt-6 max-w-reading text-small text-ink-muted">{t("disclaimer")}</p>
    </Section>
  );
}
