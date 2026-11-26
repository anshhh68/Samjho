# Samjho — Design

Samjho should feel like a well-made public service or a good newspaper: calm, plain, trustworthy, a little human. The person using it may be anxious, elderly, on a cheap phone, and reading in their second language. **Readability is the product.**

Every value below exists as a token in [`frontend/styles/globals.css`](frontend/styles/globals.css). Tailwind's default colours, radii, shadows, fonts and text sizes are **switched off**, so a class like `bg-blue-500` or `rounded-xl` simply doesn't exist. If you need a value that isn't here, add it here first.

---

## 1. Principles

1. **Paper, not app.** Warm paper background, ink text, thin rules. Separate things with hairlines and space, not boxes and shadows.
2. **One accent.** Deep green means "act here": buttons, links, focus. Amber means only _deadline_. Brick red means only _urgent_. Nothing else gets colour.
3. **Asymmetric and editorial.** Uneven columns, a narrow margin for notes, headings that hang left. Avoid identical centred sections.
4. **Say it like a person.** Loading and empty states are full sentences ("Reading your document… this usually takes 10–20 seconds").
5. **Nothing decorative that a slow phone has to pay for.** Grain is a tiny tiled SVG; motion is short and optional.

Not allowed: gradients, glows, glass, blobs, sparkles/magic metaphors, emoji as icons, "Powered by AI", pill-shaped buttons, heavy cards, the same shadow on everything.

---

## 2. Colour

Defined as CSS variables on `:root`, swapped for dark mode (system preference, or `data-theme="dark"` on `<html>`).

| Token (`bg-*`, `text-*`, `border-*`) | Light     | Dark      | Use                                                    |
| ------------------------------------ | --------- | --------- | ------------------------------------------------------ |
| `paper`                              | `#F7F4EE` | `#1E1C19` | Page background                                        |
| `paper-raised`                       | `#FCFAF6` | `#26231F` | The one lifted sheet on a page (upload area, document) |
| `paper-sunk`                         | `#EFEAE1` | `#171512` | Insets: OCR text, inputs                               |
| `ink`                                | `#1B1B1F` | `#ECE6DA` | Body and headings                                      |
| `ink-muted`                          | `#4F4C46` | `#BDB5A7` | Secondary text                                         |
| `ink-faint`                          | `#6B665D` | `#9A9284` | Captions, meta (still ≥ 4.5:1)                         |
| `rule`                               | `#DCD5C8` | `#3A3631` | Hairlines, dividers                                    |
| `rule-strong`                        | `#857C6D` | `#80776B` | Input borders, secondary buttons                       |
| `accent`                             | `#1F5D4A` | `#86C3AA` | Primary actions, links, focus                          |
| `accent-hover`                       | `#174A3B` | `#9DD1BB` | Hover/pressed                                          |
| `accent-soft`                        | `#E1EBE4` | `#22382F` | Tinted backgrounds, key-clause highlight               |
| `on-accent`                          | `#F7F4EE` | `#13201B` | Text on `accent`                                       |
| `deadline`                           | `#8A5300` | `#E6AE5E` | Deadline text and marks — **deadlines only**           |
| `deadline-soft`                      | `#F5E2BC` | `#3B2E19` | Deadline highlight                                     |
| `urgent`                             | `#9B3A2B` | `#E8907E` | Urgent text, seal — **urgent only**                    |
| `urgent-soft`                        | `#F3DDD5` | `#3E2420` | Urgent banner background                               |
| `focus`                              | `#1F5D4A` | `#9DD1BB` | Focus ring                                             |

Contrast targets (WCAG 2.2 AA): text ≥ 4.5:1 on `paper`, `paper-raised` and `paper-sunk`; UI borders that carry meaning ≥ 3:1. `ink-faint` is the lightest colour allowed for text.

### Highlighter marks (for the annotated original, Phase 3)

| Class          | Colour          | Meaning            |
| -------------- | --------------- | ------------------ |
| `.hl-key`      | `accent-soft`   | Key point          |
| `.hl-deadline` | `deadline-soft` | Date or time limit |
| `.hl-flag`     | `urgent-soft`   | Red flag           |

Marks have slightly ragged ends (skewed gradient), like a real highlighter, and wrap cleanly across lines.

---

## 3. Typography

| Role                    | Latin                                   | Indic scripts (fallback per glyph)                 |
| ----------------------- | --------------------------------------- | -------------------------------------------------- |
| Headings (`font-serif`) | Source Serif 4 (variable, optical size) | Noto Serif Devanagari / Gujarati / Tamil / Bengali |
| Body, UI (`font-sans`)  | Public Sans (variable)                  | Noto Sans Devanagari / Gujarati / Tamil / Bengali  |

All fonts load through `next/font` with script subsets, so a Hindi page only downloads Devanagari glyphs it actually uses, and there are never tofu boxes. The font stack lists every script font; the browser picks per character.

### Scale

Base body size is **18px**. Nothing a user must read is smaller than **15px**.

| Token (`text-*`) | Size | Line height | Font      | Use                      |
| ---------------- | ---- | ----------- | --------- | ------------------------ |
| `caption`        | 15px | 1.45        | sans      | Meta, footnotes          |
| `small`          | 16px | 1.5         | sans      | Helper text, buttons     |
| `body`           | 18px | 1.65        | sans      | Default                  |
| `lead`           | 21px | 1.55        | sans      | Intro paragraphs         |
| `h3`             | 24px | 1.3         | serif 600 | Section headings         |
| `h2`             | 30px | 1.2         | serif 600 | Page sections            |
| `h1`             | 36px | 1.12        | serif 600 | Page title (mobile)      |
| `display`        | 52px | 1.05        | serif 500 | Home headline (≥ 1024px) |

Indic scripts get **+0.1 line height** automatically (`:lang(hi)` etc.), because matras and conjuncts need room above and below.

Headings use `text-wrap: balance`; paragraphs use `text-wrap: pretty`. Prose is capped at `max-w-reading` (≈ 66 characters).

---

## 4. Space, layout, shape

- **Spacing:** 4px base (Tailwind's default `--spacing`). Use steps 1, 2, 3, 4, 6, 8, 12, 16, 24 (4–96px). Section gaps are 16–24; within a group 2–4.
- **Widths:** `max-w-reading` 37rem (prose), `max-w-narrow` 28rem (forms, dialogs), `max-w-page` 76rem (page frame).
- **Grid:** 12 columns on ≥ 1024px. Pages are deliberately uneven, e.g. 7 + 5, 4 + 8, with a hairline between columns rather than a gap of nothing.
- **Radius:** `rounded-xs` 2px (marks), `rounded-sm` 4px (inputs, buttons), `rounded-md` 6px (sheets). `rounded-full` is reserved for the seal, radio dots and the numbered step markers.
- **Borders:** 1px `rule` by default. 2px only for the active state and the urgent seal.
- **Shadow:** almost none. `shadow-sheet` (a 1px edge + faint lift) is only for the single raised sheet on a page; `shadow-overlay` only for menus and dialogs.
- **Tap targets:** every interactive element is at least **48 × 48px** (`min-h-12`).

---

## 5. Texture and marks

- **Paper grain:** a tiled SVG noise on `body`, ~4% visible. No fixed overlays or blend modes (they repaint on scroll on slow phones).
- **Hand-drawn underline (`.ink-underline`):** an irregular SVG stroke in `accent`, for one or two important words per screen. Never on links (links use a normal underline).
- **Seal (`.seal`):** a round stamp with a double ring, used for the logo mark and, in brick red, for "urgent".

---

## 6. Icons

Lucide only, always through `frontend/ui/Icon.tsx`: **1.75px stroke**, 20px in text, 24px in buttons. Icons sit beside a text label; an icon on its own must have an `aria-label`. No emoji.

---

## 7. Motion

- Durations: `--duration-quick` 120ms (hover, press), `--duration-calm` 240ms (reveal), `--duration-slow` 600ms (step-by-step results).
- Easing: `--ease-out-soft` `cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Allowed: the OCR scanning line, results revealing one section after another, menu open/close.
- `prefers-reduced-motion: reduce` turns all of it off (instant), including the scanning line.

---

## 8. Components

| Component          | Where                                      | Notes                                                                                                                  |
| ------------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Button             | `frontend/ui/Button.tsx`                   | `primary` (accent fill), `secondary` (ink outline), `quiet` (text). Never pill-shaped.                                 |
| Icon               | `frontend/ui/Icon.tsx`                     | Enforces stroke + size                                                                                                 |
| Disclaimer         | `frontend/common/disclaimer`               | `short` near upload, `full` in footer and on results. Not dismissible; a left rule, no box.                            |
| Header             | `frontend/common/header`                   | Wordmark, tagline, language switcher (native script names)                                                             |
| Footer             | `frontend/common/footer`                   | Full disclaimer, free legal aid (15100), privacy line                                                                  |
| Mobile action bar  | `frontend/common/mobile-action-bar`        | Sticky bottom bar on phones, thumb reach                                                                               |
| Progress steps     | `frontend/common/progress-steps`           | Add document → Check the text → Explanation. On phones only the current step is named.                                 |
| Scanning line      | `.scan-line` in globals.css                | 2px accent line moving down the page while it's read. Hidden with reduced motion.                                      |
| Quality notice     | `frontend/pages/check-text/quality-notice` | Left ink rule, camera icon, three plain tips. Asks for a clearer photo instead of guessing.                            |
| Results section    | `frontend/pages/results/Section.tsx`       | Side-head in the left margin (3 cols), content in the reading column (9). Hairline above each section.                 |
| Urgency banner     | `frontend/pages/results/urgency-banner`    | Urgent only: `urgent-soft` band, brick border, rotated double-ring stamp. Others: one quiet line.                      |
| Deadline timeline  | `frontend/pages/results/deadlines`         | Vertical hairline with amber dots; countdown chip in `deadline` / `deadline-soft`; passed dates go grey.               |
| Annotated document | `frontend/pages/results/original-document` | Raised sheet with `.hl-key` / `.hl-deadline` / `.hl-flag` marks and superscript numbers; numbered notes in the margin. |
| Theme toggle       | `frontend/common/header/ThemeToggle.tsx`   | Icon button (48px). Follows the system until chosen; the choice is set before paint.                                   |

---

## 9. Voice

- Short sentences. Class-8 reading level. "You", not "the user".
- Say what will happen and how long it takes.
- Never: "revolutionary", "seamless", "unlock", "magic", "AI-powered".
- Never promise outcomes. "Talk to a lawyer" is a normal, helpful suggestion, not a scare.
