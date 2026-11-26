/** Where a page's text came from. Shown to the person so they know how much to trust it. */
export type PageSource = "pdf-text" | "tesseract" | "sample";

export interface ReadPage {
  number: number;
  text: string;
  source: PageSource;
  /** 0–100, or null when the reader doesn't report one (PDF text, samples). */
  confidence: number | null;
  /** Object URL of the cleaned-up page image, for checking the text against it. */
  imageUrl: string | null;
}

export interface OcrResult {
  text: string;
  confidence: number | null;
}

/**
 * Anything that can turn a page image into text.
 * Today: Tesseract, in the browser. Another reader (for example a vision model)
 * can be added later behind the same interface.
 */
export interface OcrProvider {
  name: "tesseract";
  read(image: Blob, onProgress?: (fraction: number) => void): Promise<OcrResult>;
  dispose?(): Promise<void>;
}

export type ReadingErrorCode = "unreadableImage" | "pdfLocked" | "pdfUnreadable" | "readingFailed";

export class ReadingError extends Error {
  override name = "ReadingError";
  constructor(readonly code: ReadingErrorCode) {
    super(code);
  }
}
