import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLanguage, LANGUAGES } from "../../i18n";
import { THEME_INIT_SCRIPT } from "../../theme-script";
import "./globals.css";
import { I18nProvider } from "./i18n-provider";

export async function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  title: "Birth By Sleep Melding Database",
  description:
    "Just a small database of Birth By Sleep (Kingdom Hearts) melding",
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return (
    // The theme script changes data-theme on <html> before React hydrates.
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: constant script from src/theme.ts, no user input.
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
      </head>
      <body>
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
