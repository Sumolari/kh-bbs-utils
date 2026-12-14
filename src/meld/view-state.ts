import {
  ALL_CHARACTER_IDS,
  ALL_COMMAND_CATEGORIES,
  type CharacterId,
  type CommandCategory,
  CommandId,
  SkillId,
} from "@/data/types";
import { createLocalStore, useLocalStore } from "./local-store";

export type RecipeSortKey = "result" | "ingredients" | "chance";

export interface RecipeSort {
  key: RecipeSortKey;
  direction: 1 | -1;
}

export const DEFAULT_RECIPE_SORT: RecipeSort = { key: "result", direction: 1 };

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

// R35: each character has its own saved view.
export interface ViewState {
  recipes: Partial<Record<RecipesScope, RecipesView>>;
  inventory: Partial<Record<CharacterId, InventoryView>>;
}

const DEFAULT_RECIPES_VIEW: RecipesView = {
  results: [],
  ingredients: [],
  abilities: [],
  onlyUnconfirmed: false,
  availableFirst: false,
  sort: DEFAULT_RECIPE_SORT,
};

const DEFAULT_INVENTORY_VIEW: InventoryView = {
  search: "",
  onlyOwned: false,
  category: null,
};

const EMPTY_VIEW_STATE: ViewState = { recipes: {}, inventory: {} };

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function idList<T extends string>(value: unknown, valid: readonly T[]): T[] {
  return Array.isArray(value) ? valid.filter((id) => value.includes(id)) : [];
}

const COMMAND_IDS = Object.values(CommandId);
const SKILL_IDS = Object.values(SkillId);
const SORT_KEYS: readonly RecipeSortKey[] = ["result", "ingredients", "chance"];

function parseSort(value: unknown): RecipeSort {
  const { key, direction } = asRecord(value);
  const validKey = SORT_KEYS.find((candidate) => candidate === key);
  return validKey && (direction === 1 || direction === -1)
    ? { key: validKey, direction }
    : DEFAULT_RECIPE_SORT;
}

function parseRecipesView(value: unknown): RecipesView {
  const view = asRecord(value);
  return {
    results: idList(view.results, COMMAND_IDS),
    ingredients: idList(view.ingredients, COMMAND_IDS),
    abilities: idList(view.abilities, SKILL_IDS),
    onlyUnconfirmed: view.onlyUnconfirmed === true,
    availableFirst: view.availableFirst === true,
    sort: parseSort(view.sort),
  };
}

function parseInventoryView(value: unknown): InventoryView {
  const view = asRecord(value);
  return {
    search: typeof view.search === "string" ? view.search : "",
    onlyOwned: view.onlyOwned === true,
    category:
      ALL_COMMAND_CATEGORIES.find((category) => category === view.category) ??
      null,
  };
}

// Values that are not valid become the defaults; the other values stay.
function parseViewState(value: unknown): ViewState {
  const { recipes, inventory } = asRecord(value);
  const state: ViewState = { recipes: {}, inventory: {} };
  for (const scope of [...ALL_CHARACTER_IDS, "none"] as const) {
    const view = asRecord(recipes)[scope];
    if (view !== undefined) state.recipes[scope] = parseRecipesView(view);
  }
  for (const character of ALL_CHARACTER_IDS) {
    const view = asRecord(inventory)[character];
    if (view !== undefined) {
      state.inventory[character] = parseInventoryView(view);
    }
  }
  return state;
}

export const VIEW_STORAGE_KEY = "kh-bbs-utils.view.v1";

const store = createLocalStore(
  VIEW_STORAGE_KEY,
  parseViewState,
  EMPTY_VIEW_STATE,
);

export function useRecipesView(scope: RecipesScope) {
  const view = useLocalStore(store).recipes[scope] ?? DEFAULT_RECIPES_VIEW;
  const update = (patch: Partial<RecipesView>) =>
    store.set((state) => ({
      ...state,
      recipes: {
        ...state.recipes,
        [scope]: {
          ...(state.recipes[scope] ?? DEFAULT_RECIPES_VIEW),
          ...patch,
        },
      },
    }));
  return [view, update] as const;
}

export function useInventoryView(character: CharacterId) {
  const view =
    useLocalStore(store).inventory[character] ?? DEFAULT_INVENTORY_VIEW;
  const update = (patch: Partial<InventoryView>) =>
    store.set((state) => ({
      ...state,
      inventory: {
        ...state.inventory,
        [character]: {
          ...(state.inventory[character] ?? DEFAULT_INVENTORY_VIEW),
          ...patch,
        },
      },
    }));
  return [view, update] as const;
}
