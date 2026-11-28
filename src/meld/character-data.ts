import { CHARACTER_COMMANDS } from "@/data/character-commands";
import type { CharacterId, CommandId } from "@/data/types";
import { ALL_RECIPES, type Recipe } from "./recipes";

export const LOW_PERCENTAGE_LIMIT = 70;

export interface CharacterRecipe extends Recipe {
  // Success percentage for the selected character.
  chance: number;
}

export interface MeldData {
  character: CharacterId;
  showLow: boolean;
  // Commands that the character can use.
  commands: readonly CommandId[];
  // All recipes that the character can use, also the ones that the filter hides.
  usableRecipes: readonly CharacterRecipe[];
  // Recipes that the character can use and that the current filter shows.
  recipes: readonly CharacterRecipe[];
  recipesByResult: ReadonlyMap<CommandId, readonly CharacterRecipe[]>;
  recipesByIngredient: ReadonlyMap<CommandId, readonly CharacterRecipe[]>;
  // Number of recipes below LOW_PERCENTAGE_LIMIT that the filter hides, for each result.
  hiddenCountByResult: ReadonlyMap<CommandId, number>;
  // Fewest meld steps (tree depth) from base commands.
  complexity: ReadonlyMap<CommandId, number>;
  // Fewest melds in total from base commands.
  minMelds: ReadonlyMap<CommandId, number>;
}

function groupBy<K, V>(items: readonly V[], keys: (item: V) => readonly K[]) {
  const groups = new Map<K, V[]>();
  for (const item of items) {
    for (const key of new Set(keys(item))) {
      const group = groups.get(key);
      if (group) group.push(item);
      else groups.set(key, [item]);
    }
  }
  return groups;
}

// Recipes can make cycles, so this repeats until no cost gets lower.
function lowestCosts(
  commands: readonly CommandId[],
  recipesByResult: ReadonlyMap<CommandId, readonly CharacterRecipe[]>,
  combine: (first: number, second: number) => number,
) {
  const costs = new Map<CommandId, number>();
  for (const command of commands) {
    if (!recipesByResult.has(command)) costs.set(command, 0);
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const [result, recipes] of recipesByResult) {
      for (const {
        ingredients: [first, second],
      } of recipes) {
        const firstCost = costs.get(first);
        const secondCost = costs.get(second);
        if (firstCost === undefined || secondCost === undefined) continue;
        const cost = combine(firstCost, secondCost);
        const current = costs.get(result);
        if (current === undefined || cost < current) {
          costs.set(result, cost);
          changed = true;
        }
      }
    }
  }
  return costs;
}

function buildMeldData(character: CharacterId, showLow: boolean): MeldData {
  const usable: CharacterRecipe[] = [];
  for (const recipe of ALL_RECIPES) {
    const chance = recipe.percentage[character];
    if (chance !== undefined) usable.push({ ...recipe, chance });
  }
  const recipes = showLow
    ? usable
    : usable.filter((recipe) => recipe.chance >= LOW_PERCENTAGE_LIMIT);

  const hiddenCountByResult = new Map<CommandId, number>();
  if (!showLow) {
    for (const recipe of usable) {
      if (recipe.chance < LOW_PERCENTAGE_LIMIT) {
        hiddenCountByResult.set(
          recipe.result,
          (hiddenCountByResult.get(recipe.result) ?? 0) + 1,
        );
      }
    }
  }

  const commands = [
    ...new Set<CommandId>([
      ...CHARACTER_COMMANDS[character],
      ...usable.flatMap((recipe) => [recipe.result, ...recipe.ingredients]),
    ]),
  ];
  const recipesByResult = groupBy(recipes, (recipe) => [recipe.result]);

  return {
    character,
    showLow,
    commands,
    usableRecipes: usable,
    recipes,
    recipesByResult,
    recipesByIngredient: groupBy(recipes, (recipe) => recipe.ingredients),
    hiddenCountByResult,
    complexity: lowestCosts(
      commands,
      recipesByResult,
      (first, second) => Math.max(first, second) + 1,
    ),
    minMelds: lowestCosts(
      commands,
      recipesByResult,
      (first, second) => first + second + 1,
    ),
  };
}

const cache = new Map<string, MeldData>();

export function getMeldData(character: CharacterId, showLow: boolean) {
  const key = `${character}:${showLow}`;
  let data = cache.get(key);
  if (!data) {
    data = buildMeldData(character, showLow);
    cache.set(key, data);
  }
  return data;
}
