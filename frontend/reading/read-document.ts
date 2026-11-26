import { MAX_PAGES, type FileKind } from "@/shared/utils/upload-rules";
import { readPdfPages } from "./pdf";
import { prepareImage, type Rotation } from "./prepare-image";
import { createTesseractProvider } from "./tesseract-provider";
import { ReadingError, type OcrProvider, type PageSource, type ReadPage } from "./types";

export interface ReadingInput {
  file: Blob;
  kind: FileKind;
  rotation: Rotation;
}

export interface ReadingProgress {
  page: number;
  stage: "preparing" | "reading";
  /** 0–1 within the current page. */
  fraction: number;
  engine: PageSource;
  /** The page being read, for the scanning animation. */
  imageUrl: string | null;
}

export interface ReadingOutcome {
  pages: ReadPage[];
  /** True when there were more than MAX_PAGES pages and we stopped. */
  truncated: boolean;
}

interface ReadOptions {
  forceOcr?: boolean;
  /** Tesseract models to load, e.g. ["eng", "hin"]. */
  models?: string[];
  onProgress: (progress: ReadingProgress) => void;
  signal?: AbortSignal;
}

/**
 * Turns the person's photos and PDFs into text, page by page.
 * PDF pages with embedded text use it directly; everything else is read by OCR on the
 * device, so photos never leave the phone.
 */
export async function readDocument(
  inputs: ReadingInput[],
  { forceOcr = false, models, onProgress, signal }: ReadOptions,
): Promise<ReadingOutcome> {
  const ocr: OcrProvider = createTesseractProvider(models);
  let truncated = false;
  const pages: ReadPage[] = [];
  const createdUrls: string[] = [];

  const track = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    createdUrls.push(url);
    return url;
  };

  const runOcr = async (image: Blob, page: number, imageUrl: string) => {
    const report = (fraction: number) =>
      onProgress({ page, stage: "reading", fraction, engine: ocr.name, imageUrl });
    report(0);
    try {
      return { ...(await ocr.read(image, report)), source: ocr.name };
    } catch {
      signal?.throwIfAborted();
      throw new ReadingError("readingFailed");
    }
  };

  try {
    for (const input of inputs) {
      signal?.throwIfAborted();
      if (pages.length >= MAX_PAGES) {
        truncated = true;
        break;
      }

      if (input.kind === "image") {
        const number = pages.length + 1;
        onProgress({
          page: number,
          stage: "preparing",
          fraction: 0,
          engine: ocr.name,
          imageUrl: null,
        });
        const image = await prepareImage(input.file, input.rotation);
        const imageUrl = track(image);
        const result = await runOcr(image, number, imageUrl);
        pages.push({ number, imageUrl, ...result, text: result.text.trim() });
        continue;
      }

      const pdfPages = readPdfPages(input.file, MAX_PAGES - pages.length, { forceOcr });
      let readFromThisPdf = 0;
      try {
        for (;;) {
          signal?.throwIfAborted();
          const number = pages.length + 1;
          onProgress({
            page: number,
            stage: "preparing",
            fraction: 0,
            engine: "pdf-text",
            imageUrl: null,
          });
          const step = await pdfPages.next();
          if (step.done) {
            if (step.value.totalPages > readFromThisPdf) truncated = true;
            break;
          }
          readFromThisPdf += 1;
          const imageUrl = track(step.value.image);
          if (step.value.text) {
            pages.push({
              number,
              text: step.value.text,
              source: "pdf-text",
              confidence: null,
              imageUrl,
            });
          } else {
            const result = await runOcr(step.value.image, number, imageUrl);
            pages.push({ number, imageUrl, ...result, text: result.text.trim() });
          }
        }
      } finally {
        // If we stop early (Stop button, error), make the PDF reader run its own cleanup,
        // which closes its worker and frees the document from memory.
        await pdfPages.return({ totalPages: 0 });
      }
    }
    return { pages, truncated };
  } catch (error) {
    createdUrls.forEach((url) => URL.revokeObjectURL(url));
    throw error;
  } finally {
    await ocr.dispose?.();
  }
}
