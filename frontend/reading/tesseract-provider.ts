import type { Worker } from "tesseract.js";
import type { Locale } from "@/shared/languages/locales";
import { detectScripts, type DocumentScript } from "@/shared/utils/detect-script";
import type { OcrProvider, OcrResult } from "./types";

/**
 * Which reading models to load, by the document's likely language (the interface language
 * unless the person picks another). Loading all six at once is slow on cheap phones and makes
 * look-alike letters more likely, so each set is English plus the scripts people meet there.
 */
export const OCR_MODELS: Record<Locale, string[]> = {
  en: ["eng", "hin", "guj"],
  hi: ["eng", "hin"],
  mr: ["eng", "mar", "hin"],
  gu: ["eng", "guj", "hin"],
  ta: ["eng", "tam"],
  bn: ["eng", "ben"],
};

/** Models that read each Indian script. */
const MODELS_FOR_SCRIPT: Partial<Record<DocumentScript, string[]>> = {
  devanagari: ["mar", "hin"],
  gujarati: ["guj"],
  tamil: ["tam"],
  bengali: ["ben"],
};

/**
 * Reads text in the browser. Needs no key or billing, and the image never leaves the phone.
 * Engine and language files are served from our own /public.
 *
 * With two Indian scripts loaded together, Tesseract sometimes swaps in look-alike letters
 * from the other script. So when one script clearly dominates the first read, we re-read with
 * only that script's models (plus English) and keep using them for later pages.
 */
export function createTesseractProvider(models: string[] = OCR_MODELS.en): OcrProvider {
  let worker: Promise<Worker> | null = null;
  let narrowed = false;
  let reportProgress: ((fraction: number) => void) | undefined;

  const getWorker = () => {
    worker ??= import("tesseract.js").then(({ createWorker, OEM }) =>
      createWorker(models, OEM.LSTM_ONLY, {
        workerPath: "/tesseract/worker.min.js",
        corePath: "/tesseract/core",
        langPath: "/tesseract/lang",
        workerBlobURL: false,
        logger: (message) => {
          if (message.status === "recognizing text") reportProgress?.(message.progress);
        },
      }),
    );
    return worker;
  };

  const recognize = async (image: Blob): Promise<OcrResult> => {
    const { data } = await (await getWorker()).recognize(image);
    return { text: data.text, confidence: Math.round(data.confidence) };
  };

  return {
    name: "tesseract",
    async read(image, onProgress) {
      reportProgress = onProgress;
      const first = await recognize(image);
      if (narrowed) return first;

      // minShare 0: even three or four stray letters count.
      const indian = detectScripts(first.text, 0).filter(({ script }) => script !== "latin");
      const main = indian[0];
      const runnerUp = indian[1];
      const keep =
        (main && MODELS_FOR_SCRIPT[main.script]?.filter((m) => models.includes(m))) ?? [];
      if (!main || !runnerUp || keep.length === 0) return first;
      // A real two-script document has plenty of both; stray look-alikes are a small minority.
      if (runnerUp.share > main.share * 0.25) return first;

      // Stray letters from the other script: re-read with just the dominant one.
      narrowed = true;
      await (await getWorker()).reinitialize(["eng", ...keep].join("+"));
      onProgress?.(0);
      return recognize(image);
    },
    async dispose() {
      const current = worker;
      worker = null;
      narrowed = false;
      if (current) await (await current).terminate();
    },
  };
}
