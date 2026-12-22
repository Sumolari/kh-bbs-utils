import type {
  CharacterId,
  CommandCategory,
  CommandId,
  SkillId,
} from "@/data/types";

// The format of the saved views (R35) in localStorage. src/components/view-storage.ts reads and
// writes it; the end-to-end tests use these types to save a view before a page loads.

export const VIEW_STORAGE_KEY = "kh-bbs-utils.view.v1";

export type RecipeSortKey = "result" | "ingredients" | "chance";

export interface RecipeSort {
  key: RecipeSortKey;
  direction: 1 | -1;
}

// The filters, options and sort of the "Recetas" table (R27).
export interface RecipesView {
  results: readonly CommandId[];
  ingredients: readonly CommandId[];
  abilities: readonly SkillId[];
  onlyUnconfirmed: boolean;
  availableFirst: boolean;
  sort: RecipeSort;
}

// The filters of the command list in the "Inventario" tab (R30d).
export interface InventoryView {
  search: string;
  onlyOwned: boolean;
  // null: the "Comandos" tab, all types.
  category: CommandCategory | null;
}

// "none": the "Recetas" table without a selected character.
export type RecipesScope = CharacterId | "none";

export interface ViewState {
  recipes: Partial<Record<RecipesScope, RecipesView>>;
  inventory: Partial<Record<CharacterId, InventoryView>>;
}
