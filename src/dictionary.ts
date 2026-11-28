import { COMMAND_CATEGORY_NAMES, COMMAND_NAMES } from "./data/command-names";
import { SKILL_INGREDIENT_NAMES, SKILLS } from "./data/crystal-skills";
import { CharacterId, type LocalizableString } from "./data/types";
import type { Dictionary, Language } from "./i18n";
import { UI_EN, UI_ES } from "./ui-strings";

// Only server components import this module, so the names of all languages stay out of the browser bundle.

const LANGUAGE_NAMES = {
  en: { en: "English", es: "Spanish" },
  es: { en: "Inglés", es: "Español" },
} as const satisfies Record<Language, Record<Language, string>>;

const CHARACTER_NAMES = {
  [CharacterId.aqua]: "Aqua",
  [CharacterId.terra]: "Terra",
  [CharacterId.ventus]: "Ventus",
} as const satisfies Record<CharacterId, string>;

const UI = { en: UI_EN, es: UI_ES } as const satisfies Record<
  Language,
  Dictionary["ui"]
>;

function inLanguage<K extends string>(
  names: Record<K, LocalizableString>,
  lang: Language,
): Record<K, string> {
  return Object.fromEntries(
    Object.entries<LocalizableString>(names).map(([id, name]) => [
      id,
      name[lang],
    ]),
  ) as Record<K, string>;
}

export function dictionaryFor(lang: Language): Dictionary {
  return {
    lang,
    language: LANGUAGE_NAMES[lang],
    character: CHARACTER_NAMES,
    ui: UI[lang],
    commands: inLanguage(COMMAND_NAMES, lang),
    categories: inLanguage(COMMAND_CATEGORY_NAMES, lang),
    skills: inLanguage(SKILLS, lang),
    crystals: inLanguage(SKILL_INGREDIENT_NAMES, lang),
  };
}
