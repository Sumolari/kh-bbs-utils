import { signal } from "@preact/signals";
import type { FilterOption, FilterOptions } from "../lib/build-data";
import { pageCharacter, pageJson, perPage } from "./page-state";
import { readView, saveView } from "./view-storage";

// The state that all islands of the table share. The islands are in one bundle, so they share this
// module. Each page has its own state: the scope and the options change with the page.

export type SortKey = "result" | "ingredients" | "chance";
export type FilterColumn = keyof FilterOptions;

export interface RecipesView {
  results: string[];
  ingredients: string[];
  abilities: string[];
  onlyUnconfirmed: boolean;
  // With a character: the recipes that the inventory can make now come first.
  availableFirst: boolean;
  sort: { key: SortKey; direction: 1 | -1 };
}

export const DEFAULT_VIEW: RecipesView = {
  results: [],
  ingredients: [],
  abilities: [],
  onlyUnconfirmed: false,
  availableFirst: false,
  sort: { key: "result", direction: 1 },
};

// R35: each character has its own saved view; "none" is the table without a character.
const scope = () => pageCharacter() ?? "none";

const pageView = perPage(() => signal<RecipesView>(DEFAULT_VIEW));
/** The view; a component that reads it renders again when it changes. */
export const view = () => pageView().value;

function save(next: RecipesView) {
  saveView("recipes", scope(), next);
}

export function updateView(patch: Partial<RecipesView>) {
  const next = { ...pageView().value, ...patch };
  save(next);
  pageView().value = next;
}

const loaded = perPage(() => ({ done: false }));

/** Reads the saved view once for each page. Call it after hydration: the static HTML has the default view. */
export function loadSavedView() {
  if (loaded().done) return;
  loaded().done = true;
  const saved = readView("recipes", scope()) as
    | Partial<RecipesView>
    | undefined;
  if (!saved) return;
  const options = filterOptions();
  const known = (column: FilterColumn, ids: unknown) =>
    Array.isArray(ids)
      ? options[column]
          .filter((option) => ids.includes(option.id))
          .map((option) => option.id)
      : [];
  const sort = saved.sort;
  pageView().value = {
    results: known("results", saved.results),
    ingredients: known("ingredients", saved.ingredients),
    abilities: known("abilities", saved.abilities),
    onlyUnconfirmed: saved.onlyUnconfirmed === true,
    availableFirst: saved.availableFirst === true,
    sort:
      sort &&
      ["result", "ingredients", "chance"].includes(sort.key) &&
      (sort.direction === 1 || sort.direction === -1)
        ? sort
        : DEFAULT_VIEW.sort,
  };
}

/** The filter options. The page has them once, in a JSON script, so the islands do not repeat them. */
export const filterOptions = perPage(() =>
  pageJson<FilterOptions>("recipe-filter-options", {
    results: [],
    ingredients: [],
    abilities: [],
  }),
);

export function optionLabel(
  column: FilterColumn,
  id: string,
): FilterOption | undefined {
  return filterOptions()[column].find((option) => option.id === id);
}
