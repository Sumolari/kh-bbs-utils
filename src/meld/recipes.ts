import { MELD_CONFLICTS } from "@/data/meld-conflicts";
import {
  COMMAND_SYNTHESIS_RECIPES,
  SHOTLOCK_SYNTHESIS_RECIPES,
} from "@/data/meld-recipes";
import type {
  CommandId,
  MeldConflict,
  PercentageByCharacter,
  SkillTypeId,
} from "@/data/types";

export interface Recipe {
  id: string;
  result: CommandId;
  ingredients: readonly [CommandId, CommandId];
  // Shotlock recipes have no skill type.
  skillType: SkillTypeId | undefined;
  percentage: PercentageByCharacter;
}

function recipeKey(result: CommandId, first: CommandId, second: CommandId) {
  return [result, ...[first, second].sort()].join(":");
}

export const ALL_RECIPES: readonly Recipe[] = [
  ...COMMAND_SYNTHESIS_RECIPES.map((recipe) => ({
    result: recipe.result,
    ingredients: [recipe.firstIngredient, recipe.secondIngredient] as const,
    skillType: recipe.skillType as SkillTypeId | undefined,
    percentage: recipe.percentage as PercentageByCharacter,
  })),
  ...SHOTLOCK_SYNTHESIS_RECIPES.map((recipe) => ({
    result: recipe.result,
    ingredients: [recipe.firstIngredient, recipe.secondIngredient] as const,
    skillType: undefined,
    percentage: recipe.percentage as PercentageByCharacter,
  })),
].map((recipe) => ({
  ...recipe,
  id: recipeKey(recipe.result, recipe.ingredients[0], recipe.ingredients[1]),
}));

const conflictsByKey = new Map(
  MELD_CONFLICTS.map((conflict) => [
    recipeKey(conflict.result, ...conflict.ingredients),
    conflict,
  ]),
);

export function conflictFor(recipe: Recipe): MeldConflict | undefined {
  return conflictsByKey.get(recipe.id);
}

export const RECIPES_BY_RESULT = Map.groupBy(
  ALL_RECIPES,
  (recipe) => recipe.result,
);

/** The highest percentage of any character. */
export function bestChance(recipe: Recipe) {
  return Math.max(...Object.values(recipe.percentage));
}
