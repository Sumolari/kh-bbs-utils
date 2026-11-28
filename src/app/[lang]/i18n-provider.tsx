"use client";

import { createContext, type PropsWithChildren, use, useMemo } from "react";
import { I18nextProvider } from "react-i18next";
import { createI18n, type Dictionary } from "../../i18n";

const DictionaryContext = createContext<Dictionary | null>(null);

export function I18nProvider({
  dictionary,
  children,
}: PropsWithChildren<{ dictionary: Dictionary }>) {
  const i18n = useMemo(() => createI18n(dictionary), [dictionary]);
  return (
    <DictionaryContext value={dictionary}>
      <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
    </DictionaryContext>
  );
}

/** The text of the page in its language (see Dictionary in src/i18n.ts). */
export function useDictionary() {
  const dictionary = use(DictionaryContext);
  if (!dictionary)
    throw new Error("useDictionary must be used inside I18nProvider");
  return dictionary;
}
