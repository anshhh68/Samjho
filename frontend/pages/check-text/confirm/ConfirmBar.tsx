"use client";

import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { confirmText, explain, resetDocument } from "@/frontend/state/document-store";
import type { Locale } from "@/shared/languages/locales";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";
import clsx from "clsx";
import { useRouter } from "@/shared/languages/navigation";

/** Only the fact that the box was ticked is remembered — never the document. */
const ACK_KEY = "samjho:disclaimer-ack:v1";

/**
 * Browsers set to block cookies throw on any localStorage access.
 * Then we simply ask for the tick every time instead of crashing the page.
 */
function readAck(): boolean {
  try {
    return localStorage.getItem(ACK_KEY) === "yes";
  } catch {
    return false;
  }
}

function saveAck() {
  try {
    localStorage.setItem(ACK_KEY, "yes");
  } catch {
    // Storage blocked: nothing to remember, nothing to break.
  }
}

/**
 * "Looks right, explain it", with the one-time "not legal advice" checkbox.
 * Sticks to the bottom of the screen on phones, within thumb reach.
 */
export function ConfirmBar({ blocked }: { blocked: boolean }) {
  const t = useTranslations("check");
  const router = useRouter();
  const locale = useLocale() as Locale;
  const [acknowledgedBefore, setAcknowledgedBefore] = useState(true);
  const [ticked, setTicked] = useState(false);
  const [showAckError, setShowAckError] = useState(false);
  const checkboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAcknowledgedBefore(readAck());
  }, []);

  // Load the results page ahead of the click.
  useEffect(() => router.prefetch("/results"), [router]);

  const onConfirm = () => {
    if (!acknowledgedBefore && !ticked) {
      setShowAckError(true);
      checkboxRef.current?.focus();
      return;
    }
    if (!acknowledgedBefore) {
      saveAck();
      setAcknowledgedBefore(true);
    }
    confirmText();
    // Ask for the explanation now, so it runs while the results page opens.
    void explain(locale);
    router.push("/results");
  };

  const startOver = () => {
    resetDocument();
    router.push("/");
  };

  // A fragment on purpose: the sticky button's parent must be the tall text section,
  // so it stays in thumb reach while the person scrolls through the text.
  return (
    <>
      {!acknowledgedBefore && !blocked && (
        <div className="mt-8">
          <label className="flex min-h-12 cursor-pointer items-start gap-3 text-small">
            <input
              ref={checkboxRef}
              type="checkbox"
              checked={ticked}
              onChange={(event) => {
                setTicked(event.target.checked);
                if (event.target.checked) setShowAckError(false);
              }}
              aria-describedby={showAckError ? "ack-error" : undefined}
              aria-invalid={showAckError || undefined}
              className="mt-0.5 size-6 shrink-0 cursor-pointer accent-accent"
            />
            <span>{t("ack")}</span>
          </label>
          {showAckError && (
            <p id="ack-error" role="alert" className="ms-9 text-small font-semibold text-urgent">
              {t("ackNeeded")}
            </p>
          )}
        </div>
      )}

      {!blocked && (
        <div
          className={clsx(
            "sticky bottom-0 z-20 -mx-4 mt-6 border-t border-rule bg-paper px-4 pt-3 pb-safe",
            "sm:static sm:mx-0 sm:border-t-0 sm:bg-transparent sm:px-0 sm:pt-0 sm:pb-0",
          )}
        >
          <Button onClick={onConfirm} className="min-h-14 w-full text-body sm:w-auto">
            {t("looksRight")}
            <Icon icon={ArrowRight} size={24} className="rtl:rotate-180" />
          </Button>
        </div>
      )}

      <Button variant="quiet" onClick={startOver} className="-ms-3 mt-4">
        {t("startOver")}
      </Button>
    </>
  );
}
