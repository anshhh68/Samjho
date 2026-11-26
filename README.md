# Samjho

Samjho explains Indian legal documents (rent agreements, bank notices, court summons, government letters) in plain language, in the reader's own language, and points them to free legal aid. It is not legal advice.

Interface and explanations in **English, हिन्दी, ગુજરાતી, मराठी, தமிழ், বাংলা**.

## Run it

```bash
npm install                  # also copies the reading engines into public/
cp .env.example .env.local   # then add your GROQ_API_KEY
npm run dev                  # http://localhost:3000 → redirects to /en
```

Needs Node 20 or newer.

| Command                                                 | What it does                                                                                 |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `npm run dev`                                           | Development server                                                                           |
| `npm run build` / `npm start`                           | Production build / serve it                                                                  |
| `npm test`                                              | Unit tests (Vitest)                                                                          |
| `npm run test:e2e`                                      | Browser tests (Playwright) against a production build: run `npm run build` first             |
| `npm run check:prompts`                                 | Runs the sample documents through the real AI and prints a quality report (uses Groq tokens) |
| `npm run lint` · `npm run typecheck` · `npm run format` | Code checks                                                                                  |

## Where things are

Find code by where it shows up on screen.

```
frontend/                  everything the user sees
  pages/home/              /en: upload area, samples, how it works, FAQ
  pages/check-text/        /en/check: "is this what your document says?"
  pages/results/           /en/results: one folder per section (urgency-banner, deadlines,
                           next-steps, original-document, find-help, ask-a-question…)
  pages/history/           /en/history: documents saved on this device
  pages/about/             /en/about: privacy and limits
  common/                  on every page: layout, header (language, dark mode), footer,
                           disclaimer, progress steps, read aloud, PWA
  reading/                 reads documents in the browser: photo clean-up, PDF text, Tesseract OCR
  state/                   the current document (memory only) and saved history (IndexedDB)
  ui/                      basic building blocks (Button, Icon)
  styles/                  design tokens (globals.css), fonts, DESIGN.md (the design rules)
backend/                   server-only code that holds the API key
  explain-document/        /api/analyze: the explanation, with our checks on the AI's answer
  chat/                    /api/chat: follow-up questions, streamed
  prompts/                 versioned AI instructions and shared safety rules
  safety/                  env keys, rate limiting, log redaction
  groq.ts                  the Groq connection
shared/                    used by both: languages, the explanation schema, utils
                           (dates, masking, quotes, calendar, pages, text quality, upload rules)
translations/              en, hi, gu, mr, ta, bn: all text on screen
fixtures/                  made-up sample documents and the prompt quality script
tests/                     unit/ (Vitest), e2e/ (Playwright, incl. accessibility), configs
app/                       Next.js URL map: one-line files that point into frontend/ or backend/
```

A few files must stay in the project root because the tools only look there: `package.json` (also holds the PostCSS and Prettier settings), `package-lock.json`, `tsconfig.json`, `next.config.ts`, `next-env.d.ts`, `middleware.ts` (sends visitors to their language), `eslint.config.mjs`, `.gitignore` and the `.env` files. In VS Code they are folded under `package.json`, `next.config.ts` and `.env.example` (see `.vscode/settings.json`).

- **Change some wording:** edit `translations/<language>.json`. `npm test` checks every language has every key and placeholder.
- **Change colours, fonts or sizes:** edit `frontend/styles/globals.css`, and keep [`DESIGN.md`](frontend/styles/DESIGN.md) in sync.
- **Add a language:** add it to `shared/languages/locales.ts`, create `translations/<code>.json`, and for a new script add fonts in `frontend/styles/fonts.ts` and a reading model in `frontend/reading/tesseract-provider.ts`.
- **Change what the AI says:** edit `backend/prompts/`, bump the version, then run `npm run check:prompts`.

## How a document flows

1. **Add pages.** Photos or a PDF, up to 10 MB each and 10 pages in total.
2. **Read on the device.** Each photo is turned upright, shrunk to 2000px, given more contrast and re-saved, which drops all EXIF data including GPS. PDF pages with embedded text use it directly. Everything else is read by **Tesseract in the browser**, so photos never leave the phone. The reading models follow the interface language, and the check page offers "Read it again as…" for documents in another language.
3. **Check the text.** The person compares the text with their pages and fixes mistakes. A blank, too-short or jumbled page blocks the explanation and asks for a clearer photo instead of guessing.
4. **Explain.** Only the checked text goes to `/api/analyze` → Groq. The AI must return a strict JSON schema, and our code then checks its answer:
   - every quote must be found in the document, or it isn't highlighted;
   - a deadline only gets a calendar date if that date is in its own quote, so calculated or misplaced dates are dropped;
   - a summons, or any deadline within 7 days, is always "urgent";
   - account, Aadhaar, card and PAN numbers are masked to the last 4 digits, even if the AI half-masked them.
5. **Read and act.** The results show, in order: urgency → what this is → deadlines with countdowns and a calendar file → next steps to tick off → what it means → red flags → the original text with highlights and margin notes → find help → ask a question. Also available: read aloud, WhatsApp, copy, print or save as PDF, save on this device, and explain in another language.
6. **Find help.** Free legal aid always comes first (call 15100, find your DLSA). Then the right kind of professional, searched on Google Maps through a plain link: no API key, no billing, and Maps shows ratings, hours and directions itself.
7. **Ask.** `/api/chat` streams answers from the same document and explanation, under the same safety rules. It can draft a reply letter, clearly marked as a draft to check with a lawyer.

**Privacy.** Nothing is stored unless the person presses "Save on this device", and then only in that browser (IndexedDB), with "Delete everything". The server never logs document text (`backend/safety/log.ts`). The offline service worker never caches `/api/` requests. The only other things kept in the browser are the theme choice and the fact that the "not legal advice" box was ticked.

## Setting up the AI (Groq)

1. Create a free key at console.groq.com → API Keys.
2. Put it in `.env.local` as `GROQ_API_KEY`. On Vercel: Project → Settings → Environment Variables.

**Free-plan limits.** Groq's free plan allows **8,000 tokens per minute per model**. To live within it:

- The explanation uses `gpt-oss-120b`, waits up to 20 seconds if it's busy, then falls back to `gpt-oss-20b`, which has its own limit.
- Documents larger than `GROQ_MAX_DOCUMENT_TOKENS` (default 3,500, about 4 pages) get a friendly "too long" message.
- Busy periods show "try again in N seconds".

On a paid Groq plan, raise `GROQ_MAX_DOCUMENT_TOKENS`.

No other keys are needed. Google Cloud Vision and Google Places were left out on purpose because they require a billing account.

## Deploying (Vercel)

1. Import the repository in Vercel.
2. Add `GROQ_API_KEY` (and optionally the model names) as environment variables.
3. Deploy. `NEXT_PUBLIC_SITE_URL` can stay empty because Vercel's production domain is used.

The language packs are normal dependencies, so installs that skip dev packages work too.

## Tests

- **Unit (`npm test`, 58 tests):** upload rules, script detection, text quality (including one bad page among good ones), page splitting, the document store's race handling, dates, masking, quote matching, calendar files, and every translation's keys, syntax and placeholders.
- **Browser (`npm run test:e2e`):** run on desktop and phone sizes.
  - The full sample flow, with a fixed AI answer.
  - A real photo read on the device.
  - Nothing survives a refresh.
  - WCAG 2.2 AA checks (axe) on every main page in light and dark mode.
  - No sideways scrolling on a 360px phone in any of the six languages.

## Decisions and known limits

- **Reading:** Tesseract reads clear photos well and messy ones less well, so the "check the text" step is essential. Google Vision would be better but needs billing.
- **Read aloud:** uses the phone's own voices. Many Android phones have Hindi, but some lack Gujarati, Tamil or Bengali, and then the button says so.
- **Rate limiting:** in memory, per server instance (a `shortcut:` in the code). Use a shared store such as Upstash once traffic is real.
- **Libraries left out:** TanStack Query and React Hook Form, which the brief suggested. With one form and two API calls, plain `fetch` and a small store were simpler.
- **Translations:** written by hand for this build. Have a native speaker review them before launch, especially the legal terms.

## Notes

- Tailwind is pinned to **4.3.3**. From 4.3.4 it depends on an ESM-only package that breaks `next build` on Next 15. Re-check this when upgrading.
- On Windows, run tests from a terminal whose path starts with a capital drive letter (`D:\Samjho`). Vitest breaks if the same folder is seen as both `d:` and `D:`.
- Tesseract prints harmless `Parameter not found` warnings in the browser console.
