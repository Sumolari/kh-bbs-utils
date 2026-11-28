import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import { CharacterId } from "./data/types";
import { UI_EN, UI_ES } from "./ui-strings";

export const LANGUAGES = ["en", "es"] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE = "es" satisfies Language;

export function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

export const resources = {
  en: {
    language: {
      en: "English",
      es: "Spanish",
    },
    character: {
      [CharacterId.aqua]: "Aqua",
      [CharacterId.terra]: "Terra",
      [CharacterId.ventus]: "Ventus",
    },
    ui: UI_EN,
  },
  es: {
    language: {
      en: "Inglés",
      es: "Español",
    },
    character: {
      [CharacterId.aqua]: "Aqua",
      [CharacterId.terra]: "Terra",
      [CharacterId.ventus]: "Ventus",
    },
    ui: UI_ES,
  },
} as const satisfies Record<
  Language,
  {
    language: Record<Language, string>;
    character: Record<CharacterId, string>;
    ui: Record<keyof typeof UI_ES, string>;
  }
>;

export function createI18n(lng: Language) {
  const instance = createInstance();
  instance.use(initReactI18next).init({
    resources,
    lng,
    fallbackLng: DEFAULT_LANGUAGE,
    initAsync: false,
    interpolation: {
      escapeValue: false,
    },
  });
  return instance;
}
