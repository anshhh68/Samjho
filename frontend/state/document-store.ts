import { useSyncExternalStore } from "react";
import { buildSample, type SampleKey } from "@/fixtures/samples";
import type { Rotation } from "@/frontend/reading/prepare-image";
import type { ReadingProgress } from "@/frontend/reading/read-document";
import { ReadingError, type ReadingErrorCode, type ReadPage } from "@/frontend/reading/types";
import type { Locale } from "@/shared/languages/locales";
import type { Analysis, AnalyzeErrorCode } from "@/shared/schema/analysis";
import { joinPages } from "@/shared/utils/pages";
import {
  checkFile,
  fileKind,
  MAX_PAGES,
  type FileKind,
  type UploadProblem,
} from "@/shared/utils/upload-rules";

/**
 * The document the person is working on, held in memory only.
 * Nothing here is saved by itself: a refresh clears it. Only an explicit "Save on this device"
 * copies it to the browser's own storage (frontend/state/history.ts).
 */

export interface PageInput {
  id: string;
  name: string;
  file: File;
  kind: FileKind;
  rotation: Rotation;
  /** Object URL for the thumbnail (images only). */
  previewUrl: string | null;
}

export type ReadingStatus = "idle" | "reading" | "done" | "error";

export interface DocumentState {
  inputs: PageInput[];
  sample: SampleKey | null;
  status: ReadingStatus;
  progress: ReadingProgress | null;
  error: ReadingErrorCode | null;
  pages: ReadPage[];
  truncated: boolean;
  /** The text the person checks and edits. This is what gets explained. */
  text: string;
  confirmedText: string | null;
  /** Explanations of confirmedText, one per language, so switching back costs nothing. */
  explanations: Partial<Record<Locale, Analysis>>;
  explainStatus: "idle" | "loading" | "done" | "error";
  explainError: AnalyzeErrorCode | null;
  /** Seconds to wait, when the error is "busy". */
  explainRetryAfter: number | null;
  /** Ticked "what to do next" steps, keyed "language:index". */
  doneSteps: Record<string, boolean>;
  /** Set when this document has been saved to the browser's history. */
  savedId: string | null;
}

export type AddProblem = UploadProblem | "tooManyPages";

const initialState: DocumentState = {
  inputs: [],
  sample: null,
  status: "idle",
  progress: null,
  error: null,
  pages: [],
  truncated: false,
  text: "",
  confirmedText: null,
  explanations: {},
  explainStatus: "idle",
  explainError: null,
  explainRetryAfter: null,
  doneSteps: {},
  savedId: null,
};

/** Everything about the explanation, reset whenever the text changes. */
const noExplanation: Partial<DocumentState> = {
  explanations: {},
  explainStatus: "idle",
  explainError: null,
  explainRetryAfter: null,
  doneSteps: {},
  savedId: null,
};

let state = initialState;
let controller: AbortController | null = null;
let explainController: AbortController | null = null;
const listeners = new Set<() => void>();

function set(partial: Partial<DocumentState>) {
  state = { ...state, ...partial };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDocument(): DocumentState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initialState,
  );
}

/** The current state, outside React (used by the store tests). */
export function getDocument(): DocumentState {
  return state;
}

function revokeAll() {
  state.inputs.forEach((input) => input.previewUrl && URL.revokeObjectURL(input.previewUrl));
  state.pages.forEach((page) => page.imageUrl && URL.revokeObjectURL(page.imageUrl));
}

function clearReading(): Partial<DocumentState> {
  controller?.abort();
  controller = null;
  explainController?.abort();
  explainController = null;
  state.pages.forEach((page) => page.imageUrl && URL.revokeObjectURL(page.imageUrl));
  return {
    status: "idle",
    progress: null,
    error: null,
    pages: [],
    truncated: false,
    text: "",
    confirmedText: null,
    ...noExplanation,
  };
}

/* ---------- Adding pages ---------- */

export function addFiles(files: File[]): { name: string; problem: AddProblem }[] {
  const rejected: { name: string; problem: AddProblem }[] = [];
  const accepted: PageInput[] = [];

  for (const file of files) {
    const problem = checkFile(file);
    const kind = fileKind(file);
    if (problem || !kind) {
      rejected.push({ name: file.name, problem: problem ?? "wrongType" });
    } else if (state.inputs.length + accepted.length >= MAX_PAGES) {
      rejected.push({ name: file.name, problem: "tooManyPages" });
    } else {
      accepted.push({
        id: crypto.randomUUID(),
        name: file.name,
        file,
        kind,
        rotation: 0,
        previewUrl: kind === "image" ? URL.createObjectURL(file) : null,
      });
    }
  }

  if (accepted.length) {
    set({ ...clearReading(), sample: null, inputs: [...state.inputs, ...accepted] });
  }
  return rejected;
}

export function removeInput(id: string) {
  const input = state.inputs.find((item) => item.id === id);
  if (input?.previewUrl) URL.revokeObjectURL(input.previewUrl);
  set({ ...clearReading(), inputs: state.inputs.filter((item) => item.id !== id) });
}

export function rotateInput(id: string) {
  set({
    ...clearReading(),
    inputs: state.inputs.map((item) =>
      item.id === id ? { ...item, rotation: ((item.rotation + 90) % 360) as Rotation } : item,
    ),
  });
}

/* ---------- Samples ---------- */

export function loadSample(key: SampleKey) {
  revokeAll();
  controller?.abort();
  const text = buildSample(key);
  set({
    ...initialState,
    sample: key,
    status: "done",
    pages: [{ number: 1, text, source: "sample", confidence: null, imageUrl: null }],
    text,
  });
}

/* ---------- Reading ---------- */

/**
 * Reads the added pages. `language` is the document's likely language (the interface
 * language, unless the person picked another on the check page); it picks the reading models.
 */
export async function startReading(options: { forceOcr?: boolean; language?: Locale } = {}) {
  if (state.status === "reading" || state.inputs.length === 0) return;

  // One update, so the page never sees a brief "idle" and starts a second read.
  const cleared = clearReading();
  const current = new AbortController();
  controller = current;
  set({ ...cleared, status: "reading" });

  try {
    // Loaded on demand: pdf.js and Tesseract are large and only needed now.
    const [{ readDocument }, { OCR_MODELS }] = await Promise.all([
      import("@/frontend/reading/read-document"),
      import("@/frontend/reading/tesseract-provider"),
    ]);
    const outcome = await readDocument(
      state.inputs.map(({ file, kind, rotation }) => ({ file, kind, rotation })),
      {
        forceOcr: options.forceOcr,
        models: OCR_MODELS[options.language ?? "en"],
        signal: current.signal,
        onProgress: (progress) => {
          if (controller === current) set({ progress });
        },
      },
    );
    if (controller !== current) {
      outcome.pages.forEach((page) => page.imageUrl && URL.revokeObjectURL(page.imageUrl));
      return;
    }
    set({
      status: "done",
      progress: null,
      pages: outcome.pages,
      truncated: outcome.truncated,
      text: joinPages(outcome.pages),
    });
  } catch (error) {
    if (controller !== current || current.signal.aborted) return;
    set({
      status: "error",
      progress: null,
      error: error instanceof ReadingError ? error.code : "readingFailed",
    });
  } finally {
    if (controller === current) controller = null;
  }
}

/* ---------- Checking ---------- */

export function setText(text: string) {
  explainController?.abort();
  set({ text, confirmedText: null, ...noExplanation });
}

export function confirmText() {
  if (state.confirmedText === state.text) return;
  set({ confirmedText: state.text, ...noExplanation });
}

/* ---------- Explaining ---------- */

/** Explains the confirmed text in `language`, unless we already have that explanation. */
export async function explain(language: Locale) {
  const text = state.confirmedText;
  if (!text) return;
  if (state.explanations[language]) {
    set({ explainStatus: "done", explainError: null });
    return;
  }

  explainController?.abort();
  const current = new AbortController();
  explainController = current;
  set({ explainStatus: "loading", explainError: null, explainRetryAfter: null });

  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, language }),
      signal: current.signal,
    });
    if (explainController !== current) return;
    if (!response.ok) {
      const body = (await response.json().catch(() => ({}))) as { error?: AnalyzeErrorCode };
      set({
        explainStatus: "error",
        explainError: body.error ?? "failed",
        explainRetryAfter: Number(response.headers.get("Retry-After")) || null,
      });
      return;
    }
    const analysis = (await response.json()) as Analysis;
    if (explainController !== current) return;
    set({
      explanations: { ...state.explanations, [language]: analysis },
      explainStatus: "done",
    });
  } catch {
    if (explainController !== current || current.signal.aborted) return;
    const offline = typeof navigator !== "undefined" && !navigator.onLine;
    set({ explainStatus: "error", explainError: offline ? "offline" : "failed" });
  } finally {
    if (explainController === current) explainController = null;
  }
}

export function toggleStep(key: string) {
  set({ doneSteps: { ...state.doneSteps, [key]: !state.doneSteps[key] } });
}

export function markSaved(id: string | null) {
  set({ savedId: id });
}

/** Opens a document saved in the browser's history: its text and explanations come back. */
export function openSaved(entry: {
  id: string;
  text: string;
  explanations: Partial<Record<Locale, Analysis>>;
  doneSteps: Record<string, boolean>;
}) {
  revokeAll();
  controller?.abort();
  explainController?.abort();
  set({
    ...initialState,
    status: "done",
    pages: [{ number: 1, text: entry.text, source: "sample", confidence: null, imageUrl: null }],
    text: entry.text,
    confirmedText: entry.text,
    explanations: entry.explanations,
    explainStatus: "done",
    doneSteps: entry.doneSteps,
    savedId: entry.id,
  });
}

/** Forget everything: pages, text and images. */
export function resetDocument() {
  revokeAll();
  controller?.abort();
  controller = null;
  explainController?.abort();
  explainController = null;
  set(initialState);
}
