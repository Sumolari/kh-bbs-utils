import { SKILL_BY_TYPE } from "@/data/crystal-skills";
import type {
  CommandId,
  SkillId,
  SkillIngredientId,
  SkillTypeId,
} from "@/data/types";
import type { CharacterRecipe, MeldData } from "./character-data";
import type { CharacterInventory } from "./inventory";

export function skillFor(
  skillType: SkillTypeId,
  crystal: SkillIngredientId,
): SkillId {
  return SKILL_BY_TYPE[skillType][crystal];
}

export interface RecipeRank {
  // Number of ingredients (0–2) that the inventory has.
  ownedIngredients: number;
  // Fewest melds to make the result, when the user starts from the inventory.
  melds: number;
}

export function rankRecipe(
  recipe: CharacterRecipe,
  data: MeldData,
  inventory: CharacterInventory,
): RecipeRank {
  const used = new Map<CommandId, number>();
  let ownedIngredients = 0;
  let melds = 1;
  for (const ingredient of recipe.ingredients) {
    const usedCount = used.get(ingredient) ?? 0;
    used.set(ingredient, usedCount + 1);
    if ((inventory.commands[ingredient] ?? 0) > usedCount) {
      ownedIngredients++;
    } else {
      melds += data.minMelds.get(ingredient) ?? Number.POSITIVE_INFINITY;
    }
  }
  return { ownedIngredients, melds };
}

// The inventory comes first, then the fewest melds, then the highest chance.
export function compareRanked(
  a: { recipe: CharacterRecipe; rank: RecipeRank },
  b: { recipe: CharacterRecipe; rank: RecipeRank },
) {
  return (
    b.rank.ownedIngredients - a.rank.ownedIngredients ||
    a.rank.melds - b.rank.melds ||
    b.recipe.chance - a.recipe.chance
  );
}
