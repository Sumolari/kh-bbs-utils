"use client";

import { type PropsWithChildren, useMemo } from "react";
import { I18nextProvider } from "react-i18next";
import { createI18n, type Language } from "../../i18n";

export function I18nProvider({
  lang,
  children,
}: PropsWithChildren<{ lang: Language }>) {
  const i18n = useMemo(() => createI18n(lang), [lang]);
  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>;
}
