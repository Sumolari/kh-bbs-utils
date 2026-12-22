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
 * All the text of the page in one language (src/dictionary.ts). Only the build reads it: the
 * browser gets the few strings that its scripts need, in the language of the page.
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
