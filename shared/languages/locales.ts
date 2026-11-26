/**
 * Every language Samjho knows about.
 * To add a language: add an entry here, add translations/<code>.json (the translation tests
 * check every key and placeholder), and for a new script add its fonts in
 * frontend/styles/fonts.ts and its reading model in frontend/reading/tesseract-provider.ts.
 */
export type Script = "latin" | "devanagari" | "gujarati" | "tamil" | "bengali" | "arabic";

export interface LanguageInfo {
  /** BCP 47 code, used in the URL (/hi) and <html lang>. */
  code: string;
  /** Name in its own script, shown in the language switcher. */
  nativeName: string;
  englishName: string;
  script: Script;
  dir: "ltr" | "rtl";
}

export const languages = {
  en: { code: "en", nativeName: "English", englishName: "English", script: "latin", dir: "ltr" },
  hi: { code: "hi", nativeName: "हिन्दी", englishName: "Hindi", script: "devanagari", dir: "ltr" },
  gu: { code: "gu", nativeName: "ગુજરાતી", englishName: "Gujarati", script: "gujarati", dir: "ltr" },
  mr: { code: "mr", nativeName: "मराठी", englishName: "Marathi", script: "devanagari", dir: "ltr" },
  ta: { code: "ta", nativeName: "தமிழ்", englishName: "Tamil", script: "tamil", dir: "ltr" },
  bn: { code: "bn", nativeName: "বাংলা", englishName: "Bengali", script: "bengali", dir: "ltr" },
} as const satisfies Record<string, LanguageInfo>;

export type Locale = keyof typeof languages;

export const locales = Object.keys(languages) as Locale[];

export const defaultLocale: Locale = "en";
