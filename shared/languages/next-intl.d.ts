import type { Locale } from "@/shared/languages/locales";
import type en from "@/translations/en.json";

declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof en;
  }
}
