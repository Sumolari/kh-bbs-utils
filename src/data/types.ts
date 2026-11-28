// The types of the Birth by Sleep data: ids, names and records. The command, skill type and skill ids
// are plain strings, with no list of ids, until the data is added.

export type LocalizableString = Record<"es" | "en", string>;

export type CommandId = string;
export const CommandId: Readonly<Record<string, CommandId>> = {};

export type SkillTypeId = string;
export const SkillTypeId: Readonly<Record<string, SkillTypeId>> = {};

export enum CharacterId {
  aqua = "aqua",
  terra = "terra",
  ventus = "ventus",
}

export const ALL_CHARACTER_IDS = Object.values(CharacterId);

export enum CommandCategory {
  attack = "attack",
  magic = "magic",
  item = "item",
  support = "support",
  movement = "movement",
  defense = "defense",
  reprisal = "reprisal",
  shotlock = "shotlock",
  dLink = "dLink",
  finish = "finish",
  ability = "ability",
}

export const ALL_COMMAND_CATEGORIES = Object.values(CommandCategory);

// A character that is not a key cannot use the recipe.
export type PercentageByCharacter = Partial<Record<CharacterId, number>>;

export interface CommandSynthesisRecipe {
  result: CommandId;
  firstIngredient: CommandId;
  secondIngredient: CommandId;
  skillType: SkillTypeId;
  percentage: PercentageByCharacter;
}

export interface ShotlockSynthesisRecipe {
  result: CommandId;
  firstIngredient: CommandId;
  secondIngredient: CommandId;
  percentage: PercentageByCharacter;
}

export enum SkillIngredientId {
  cristalPuro = "cristalPuro",
  cristalTemporal = "cristalTemporal",
  cristalDeFuerza = "cristalDeFuerza",
  cristalDePoder = "cristalDePoder",
  cristalVital = "cristalVital",
  cristalVoraz = "cristalVoraz",
  cristalHermanador = "cristalHermanador",
}

export const ALL_SKILL_INGREDIENT_IDS = Object.values(SkillIngredientId);

export type SkillId = string;
export const SkillId: Readonly<Record<string, SkillId>> = {};

export type MeldConflictDetail =
  | { kind: "type"; khworld: SkillTypeId; khwiki: SkillTypeId }
  | {
      kind: "percentage" | "characters";
      khworld: PercentageByCharacter;
      khwiki: PercentageByCharacter;
    }
  | {
      kind: "ingredients";
      khwiki: readonly [CommandId, CommandId];
    }
  | { kind: "singleSource" };

export interface MeldConflict {
  result: CommandId;
  ingredients: readonly [CommandId, CommandId];
  detail: MeldConflictDetail;
}

export type GameTestFinding =
  | "typeConfirmed"
  | "typeCorrected"
  | "ingredientsCorrected"
  | "recipeConfirmed";

export interface GameTest {
  character: CharacterId;
  result: CommandId;
  ingredients: readonly [CommandId, CommandId];
  finding: GameTestFinding;
}
