import "@/frontend/styles/globals.css";

import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Footer } from "@/frontend/common/footer/Footer";
import { Header } from "@/frontend/common/header/Header";
import { RegisterServiceWorker } from "@/frontend/common/pwa/RegisterServiceWorker";
import { themeScript } from "@/frontend/common/header/theme-script";
import { fontVariables } from "@/frontend/styles/fonts";
import { languages, locales } from "@/shared/languages/locales";
import { resolveLocale } from "@/shared/languages/server";

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, "children">): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "meta" });

  // Page-specific links (canonical, other languages) belong to each page, not the layout,
  // or every page would claim to be the home page.
  return {
    metadataBase: siteUrl(),
    title: t("title"),
    description: t("description"),
    applicationName: "Samjho",
    icons: {
      icon: [{ url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" }],
      apple: "/icons/apple-touch-icon.png",
    },
    appleWebApp: { capable: true, title: "Samjho", statusBarStyle: "default" },
  };
}

/** The public address: set NEXT_PUBLIC_SITE_URL, or Vercel fills in its production domain. */
function siteUrl(): URL {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? (vercel ? `https://${vercel}` : "http://localhost:3000"),
  );
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Mirrors --paper in globals.css (meta tags can't read CSS variables).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#1e1c19" },
  ],
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await resolveLocale(params);
  const t = await getTranslations({ locale, namespace: "common" });

  return (
    // suppressHydrationWarning: the theme script may set data-theme before React loads.
    <html
      lang={locale}
      dir={languages[locale].dir}
      className={fontVariables}
      suppressHydrationWarning
    >
      <body>
        {/* App Router: the root layout is where Next documents beforeInteractive scripts go;
            this rule was written for the old pages/_document.js. */}
        {/* eslint-disable-next-line @next/next/no-before-interactive-script-outside-document */}
        <Script id="theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-sm focus:bg-paper-raised focus:px-4 focus:py-3 focus:shadow-overlay"
          >
            {t("skipToContent")}
          </a>
          <Header />
          <main id="main" tabIndex={-1} className="focus:outline-none">
            {children}
          </main>
          <Footer />
          <RegisterServiceWorker />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
