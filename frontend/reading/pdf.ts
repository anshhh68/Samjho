import { canvasToJpeg } from "./prepare-image";
import { ReadingError } from "./types";

const MAX_SIDE = 2000;
/** A page with fewer letters than this in its text layer is treated as a scan. */
const MIN_TEXT_LAYER_LETTERS = 20;

export interface PdfPageContent {
  number: number;
  /** Embedded text, when the PDF has a usable text layer (and we're not forcing OCR). */
  text: string | null;
  /** The page drawn as an image: for OCR when there's no text, and for the preview. */
  image: Blob;
}

/**
 * Reads up to `maxPages` pages of a PDF. Uses the embedded text where it exists and only
 * hands scanned pages to OCR. `forceOcr` ignores the text layer (some Indian-language PDFs
 * use old fonts whose embedded text is gibberish).
 */
export async function* readPdfPages(
  file: Blob,
  maxPages: number,
  { forceOcr = false }: { forceOcr?: boolean } = {},
): AsyncGenerator<PdfPageContent, { totalPages: number }> {
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";

  let pdf;
  try {
    pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  } catch (error) {
    const locked = error instanceof Error && error.name === "PasswordException";
    throw new ReadingError(locked ? "pdfLocked" : "pdfUnreadable");
  }

  try {
    const count = Math.min(pdf.numPages, maxPages);
    for (let number = 1; number <= count; number++) {
      const page = await pdf.getPage(number);

      let text: string | null = null;
      if (!forceOcr) {
        const content = await page.getTextContent();
        const joined = content.items
          .map((item) => ("str" in item ? item.str + (item.hasEOL ? "\n" : " ") : ""))
          .join("")
          .trim();
        const letters = joined.match(/\p{L}/gu)?.length ?? 0;
        if (letters >= MIN_TEXT_LAYER_LETTERS) text = joined;
      }

      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({
        scale: MAX_SIDE / Math.max(base.width, base.height),
      });
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({ canvas, viewport }).promise;
      page.cleanup();

      yield { number, text, image: await canvasToJpeg(canvas) };
    }
    return { totalPages: pdf.numPages };
  } finally {
    await pdf.destroy();
  }
}
