// Copies the in-browser reading engines into public/ so they are served from our own
// domain (no third-party CDN). Runs automatically after `npm install`.
import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const nm = (...p) => join(root, "node_modules", ...p);
const pub = (...p) => join(root, "public", ...p);

const copies = [
  // Tesseract worker + LSTM-only cores (plain, SIMD, relaxed SIMD; the worker picks one).
  [nm("tesseract.js", "dist", "worker.min.js"), pub("tesseract", "worker.min.js")],
  ...["tesseract-core-lstm", "tesseract-core-simd-lstm", "tesseract-core-relaxedsimd-lstm"].flatMap(
    (name) =>
      [".wasm.js", ".wasm"].map((ext) => [
        nm("tesseract.js-core", name + ext),
        pub("tesseract", "core", name + ext),
      ]),
  ),
  // Language models (small "best_int" LSTM versions).
  ...["eng", "hin", "mar", "guj", "tam", "ben"].map((lang) => [
    nm("@tesseract.js-data", lang, "4.0.0_best_int", `${lang}.traineddata.gz`),
    pub("tesseract", "lang", `${lang}.traineddata.gz`),
  ]),
  // pdf.js worker (legacy build: works on older Android browsers).
  [nm("pdfjs-dist", "legacy", "build", "pdf.worker.min.mjs"), pub("pdfjs", "pdf.worker.min.mjs")],
];

for (const [from, to] of copies) {
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
}
console.log(`Copied ${copies.length} reader files into public/`);
