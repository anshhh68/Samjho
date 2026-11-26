"use client";

import { Square, Volume2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/frontend/ui/Button";
import { Icon } from "@/frontend/ui/Icon";

/**
 * Reads text aloud with the phone's own voices (Web Speech API), for people who find reading
 * hard. Many Android phones have Hindi voices; some lack Gujarati, Tamil or Bengali, and then
 * we say so instead of reading in the wrong accent.
 */
export function ReadAloud({ text, lang }: { text: string; lang: string }) {
  const t = useTranslations("results.toolbar");
  const [supported, setSupported] = useState(false);
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    setSupported(true);
    const pick = () =>
      setVoice(
        speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang)) ?? null,
      );
    pick();
    speechSynthesis.addEventListener("voiceschanged", pick);
    return () => {
      speechSynthesis.removeEventListener("voiceschanged", pick);
      speechSynthesis.cancel();
      setSpeaking(false);
    };
  }, [lang]);

  if (!supported) return null;
  if (!voice) return <p className="self-center text-small text-ink-faint">{t("noVoice")}</p>;

  const start = () => {
    speechSynthesis.cancel();
    // Chrome stops long utterances after ~15 seconds, so speak sentence by sentence.
    const sentences = (text.match(/[^.!?।\n]+[.!?।]?/g) ?? [text])
      .map((s) => s.trim())
      .filter(Boolean);
    sentences.forEach((sentence, index) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.9;
      if (index === sentences.length - 1) utterance.onend = () => setSpeaking(false);
      speechSynthesis.speak(utterance);
    });
    setSpeaking(true);
  };

  const stop = () => {
    speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <Button variant="secondary" onClick={speaking ? stop : start} aria-pressed={speaking}>
      <Icon icon={speaking ? Square : Volume2} />
      {speaking ? t("stopReading") : t("readAloud")}
    </Button>
  );
}
