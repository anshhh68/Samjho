import "server-only";

/**
 * The only way server code should log errors.
 * Documents contain names, addresses and account numbers, so we never log request bodies,
 * model output or document text — only the error type, status and a scrubbed message.
 */
export function logError(area: string, error: unknown, extra?: { status?: number }) {
  const name = error instanceof Error ? error.name : typeof error;
  const message = error instanceof Error ? redact(error.message) : "";
  console.error(`[${area}] ${name}${extra?.status ? ` (${extra.status})` : ""}: ${message}`);
}

/** Masks long digit runs (account, phone, Aadhaar numbers) and trims to a short line. */
export function redact(text: string): string {
  return text
    .replace(/\d[\d\s-]{5,}\d/g, "[number]")
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .slice(0, 160);
}
