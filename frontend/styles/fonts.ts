import {
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
  Noto_Sans_Tamil,
  Noto_Serif_Bengali,
  Noto_Serif_Devanagari,
  Noto_Serif_Gujarati,
  Noto_Serif_Tamil,
  Public_Sans,
  Source_Serif_4,
} from "next/font/google";

/*
 * Latin fonts are preloaded. Script fonts are not: their @font-face rules carry a
 * unicode-range, so the browser only downloads them when a page contains that script.
 * New script? Add it here and to --font-serif / --font-sans in globals.css.
 */

const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-source-serif",
});

const publicSans = Public_Sans({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-public-sans",
});

// next/font needs its options written out literally (no shared object or spread).
const notoSerifDevanagari = Noto_Serif_Devanagari({
  display: "swap",
  preload: false,
  subsets: ["devanagari"],
  variable: "--font-noto-serif-devanagari",
});
const notoSansDevanagari = Noto_Sans_Devanagari({
  display: "swap",
  preload: false,
  subsets: ["devanagari"],
  variable: "--font-noto-sans-devanagari",
});
const notoSerifGujarati = Noto_Serif_Gujarati({
  display: "swap",
  preload: false,
  subsets: ["gujarati"],
  variable: "--font-noto-serif-gujarati",
});
const notoSansGujarati = Noto_Sans_Gujarati({
  display: "swap",
  preload: false,
  subsets: ["gujarati"],
  variable: "--font-noto-sans-gujarati",
});
const notoSerifTamil = Noto_Serif_Tamil({
  display: "swap",
  preload: false,
  subsets: ["tamil"],
  variable: "--font-noto-serif-tamil",
});
const notoSansTamil = Noto_Sans_Tamil({
  display: "swap",
  preload: false,
  subsets: ["tamil"],
  variable: "--font-noto-sans-tamil",
});
const notoSerifBengali = Noto_Serif_Bengali({
  display: "swap",
  preload: false,
  subsets: ["bengali"],
  variable: "--font-noto-serif-bengali",
});
const notoSansBengali = Noto_Sans_Bengali({
  display: "swap",
  preload: false,
  subsets: ["bengali"],
  variable: "--font-noto-sans-bengali",
});

/** Class names that expose every font as a CSS variable. Put on <html>. */
export const fontVariables = [
  sourceSerif,
  publicSans,
  notoSerifDevanagari,
  notoSansDevanagari,
  notoSerifGujarati,
  notoSansGujarati,
  notoSerifTamil,
  notoSansTamil,
  notoSerifBengali,
  notoSansBengali,
]
  .map((font) => font.variable)
  .join(" ");
