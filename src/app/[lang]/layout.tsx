import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLanguage, LANGUAGES } from "../../i18n";
import "./globals.css";
import { I18nProvider } from "./i18n-provider";

export async function generateStaticParams() {
  return LANGUAGES.map((lang) => ({ lang }));
}

export const metadata: Metadata = {
  title: "Birth By Sleep Melding Database",
  description: "Just a small database of Birth By Sleep (Kingdom Hearts) melding",
};

export default async function RootLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();

  return (
    <html lang={lang}>
      <body>
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
