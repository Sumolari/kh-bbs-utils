import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import type {
  CharacterId,
  CommandCategory,
  CommandId,
  SkillId,
  SkillIngredientId,
} from "./data/types";
import type { UI_ES } from "./ui-strings";

export const LANGUAGES = ["en", "es"] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE = "es" satisfies Language;

export function isLanguage(value: string): value is Language {
  return (LANGUAGES as readonly string[]).includes(value);
}

/**
 * All the text of the page in one language. The server builds it (src/dictionary.ts) and gives it to
 * the client, so the browser gets only the language of the page.
 */
export interface Dictionary {
  lang: Language;
  language: Record<Language, string>;
  character: Record<CharacterId, string>;
  ui: Record<keyof typeof UI_ES, string>;
  commands: Record<CommandId, string>;
  categories: Record<CommandCategory, string>;
  skills: Record<SkillId, string>;
  crystals: Record<SkillIngredientId, string>;
}

/** The i18next namespaces: the parts of the dictionary that t() reads. */
export type I18nResources = Pick<Dictionary, "language" | "character" | "ui">;

export function createI18n({ lang, language, character, ui }: Dictionary) {
  const resources: I18nResources = { language, character, ui };
  const instance = createInstance();
  instance.use(initReactI18next).init({
    resources: { [lang]: resources },
    lng: lang,
    fallbackLng: false,
    initAsync: false,
    interpolation: {
      escapeValue: false,
    },
  });
  return instance;
}
