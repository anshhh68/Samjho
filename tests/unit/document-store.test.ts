import { beforeEach, describe, expect, it, vi } from "vitest";

// The real reader needs a browser (canvas, Tesseract). Replace it with one we control.
const reader = vi.hoisted(() => ({
  calls: 0,
  finish: (() => {}) as (outcome: unknown) => void,
}));

vi.mock("@/frontend/reading/read-document", () => ({
  readDocument: vi.fn(
    () =>
      new Promise((resolve) => {
        reader.calls += 1;
        reader.finish = resolve;
      }),
  ),
}));

import {
  addFiles,
  getDocument,
  removeInput,
  resetDocument,
  startReading,
} from "@/frontend/state/document-store";

const photo = (name = "page.jpg") => new File(["x"], name, { type: "image/jpeg" });

const outcome = (text: string) => ({
  pages: [{ number: 1, text, source: "tesseract", confidence: 90, imageUrl: null }],
  truncated: false,
});

beforeEach(() => {
  resetDocument();
  reader.calls = 0;
});

describe("document store", () => {
  it("refuses an 11th page and files that aren't photos or PDFs", () => {
    const eleven = Array.from({ length: 11 }, (_, i) => photo(`p${i}.jpg`));
    const notes = new File(["x"], "notes.txt", { type: "text/plain" });

    const rejected = addFiles([...eleven, notes]);

    expect(getDocument().inputs).toHaveLength(10);
    expect(rejected).toEqual([
      { name: "p10.jpg", problem: "tooManyPages" },
      { name: "notes.txt", problem: "wrongType" },
    ]);
  });

  it("starts only one reading at a time and keeps its text", async () => {
    addFiles([photo()]);
    const first = startReading();
    void startReading();
    await vi.waitFor(() => expect(reader.calls).toBe(1));

    reader.finish(outcome("Rent is due on the 5th."));
    await first;

    expect(reader.calls).toBe(1);
    expect(getDocument()).toMatchObject({ status: "done", text: "Rent is due on the 5th." });
  });

  it("throws away a reading that finishes after the person started over", async () => {
    addFiles([photo()]);
    const reading = startReading();
    await vi.waitFor(() => expect(reader.calls).toBe(1));

    resetDocument();
    reader.finish(outcome("text from the old document"));
    await reading;

    expect(getDocument()).toMatchObject({ status: "idle", inputs: [], pages: [], text: "" });
  });

  it("clears the old text when a page is removed", async () => {
    addFiles([photo("a.jpg"), photo("b.jpg")]);
    const reading = startReading();
    await vi.waitFor(() => expect(reader.calls).toBe(1));
    reader.finish(outcome("text of both pages"));
    await reading;

    removeInput(getDocument().inputs[0]!.id);

    expect(getDocument()).toMatchObject({ status: "idle", text: "", pages: [] });
    expect(getDocument().inputs.map((input) => input.name)).toEqual(["b.jpg"]);
  });
});
