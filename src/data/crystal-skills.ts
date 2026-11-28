import type { LocalizableString, SkillId, SkillTypeId } from "./types";
import { SkillIngredientId } from "./types";

// The crystals, the ability that each crystal gives for each skill type, and the ability names.

export const SKILL_INGREDIENT_NAMES = {
  [SkillIngredientId.cristalPuro]: {
    es: "Cristal puro",
    en: "Shimmering Crystal",
  },
  [SkillIngredientId.cristalTemporal]: {
    es: "Cristal temporal",
    en: "Fleeting Crystal",
  },
  [SkillIngredientId.cristalDeFuerza]: {
    es: "Cristal de fuerza",
    en: "Pulsing Crystal",
  },
  [SkillIngredientId.cristalDePoder]: {
    es: "Cristal de poder",
    en: "Wellspring Crystal",
  },
  [SkillIngredientId.cristalVital]: {
    es: "Cristal vital",
    en: "Soothing Crystal",
  },
  [SkillIngredientId.cristalVoraz]: {
    es: "Cristal voraz",
    en: "Hungry Crystal",
  },
  [SkillIngredientId.cristalHermanador]: {
    es: "Cristal hermanador",
    en: "Abounding Crystal",
  },
} as const satisfies Record<SkillIngredientId, LocalizableString>;

export const SKILL_BY_TYPE: Readonly<
  Record<SkillTypeId, Record<SkillIngredientId, SkillId>>
> = {};

export const SKILLS: Readonly<Record<SkillId, LocalizableString>> = {};
