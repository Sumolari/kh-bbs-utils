// The types of the Birth by Sleep data: ids, names and records.

export type LocalizableString = Record<"es" | "en", string>;

export enum CommandId {}

export enum SkillTypeId {}

export enum CharacterId {}

export enum CommandCategory {}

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

export enum SkillIngredientId {}

export enum SkillId {}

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
