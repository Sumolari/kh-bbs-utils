import { visuallyHidden } from "@/components/ui/visually-hidden";
import type { RecipesView } from "./filter-state";
import { type CharacterInventory, missingIngredients } from "./inventory";
import { perPage } from "./page-state";

// The rows are static HTML. A filter or a sort moves the existing <tbody> elements; it does not
// render them again. Rows that do not match leave the table, so the even/odd stripes stay correct.

interface RowEntry {
  body: HTMLTableSectionElement;
  index: number;
  result: string;
  ingredients: string[];
  conflict: boolean;
  abilityCells: HTMLTableCellElement[];
  sort: { result: string; ingredients: string; chance: number };
}

const rowEntries = perPage((): RowEntry[] =>
  [...document.querySelectorAll<HTMLTableSectionElement>("tbody[data-recipe]")]
    .map((body) => {
      const data = body.dataset;
      return {
        body,
        index: Number(data.index),
        result: data.result ?? "",
        ingredients: (data.ingredients ?? "").split(" "),
        conflict: data.conflict !== undefined,
        abilityCells: [
          ...body.querySelectorAll<HTMLTableCellElement>("td[data-ability]"),
        ],
        sort: {
          result: data.sortResult ?? "",
          ingredients: data.sortIngredients ?? "",
          chance: Number(data.sortChance),
        },
      };
    })
    // The order of ALL_RECIPES: equal sort values keep it, as in the Next app.
    .sort((a, b) => a.index - b.index),
);

/**
 * The rows that the view shows, in its order. With an inventory and "availableFirst", the recipes
 * that the inventory can make now come first; each group keeps the sort order.
 */
export function visibleRows(
  view: RecipesView,
  inventory?: CharacterInventory,
): RowEntry[] {
  const results = new Set(view.results);
  const ingredients = new Set(view.ingredients);
  const abilities = new Set(view.abilities);
  const lang = document.documentElement.lang;
  const { key, direction } = view.sort;
  const sorted = rowEntries()
    .filter(
      (row) =>
        (results.size === 0 || results.has(row.result)) &&
        (ingredients.size === 0 ||
          row.ingredients.some((id) => ingredients.has(id))) &&
        (abilities.size === 0 ||
          row.abilityCells.some((cell) =>
            abilities.has(cell.dataset.ability ?? ""),
          )) &&
        (!view.onlyUnconfirmed || row.conflict),
    )
    .sort((a, b) => {
      const x = a.sort[key];
      const y = b.sort[key];
      const order =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), lang);
      return order * direction;
    });
  if (!inventory || !view.availableFirst) return sorted;
  const canMake = (row: RowEntry) =>
    missingIngredients(inventory, row.ingredients).length === 0;
  return [...sorted.filter(canMake), ...sorted.filter((row) => !canMake(row))];
}

const MATCH_CLASS = "ability-match-label";

function markAbilities(row: RowEntry, abilities: ReadonlySet<string>) {
  for (const cell of row.abilityCells) {
    const match =
      abilities.size > 0 && abilities.has(cell.dataset.ability ?? "");
    cell.toggleAttribute("data-match", match);
    cell.toggleAttribute("data-dim", abilities.size > 0 && !match);
    const label = cell.querySelector(`.${MATCH_CLASS}`);
    if (match && !label) {
      const span = document.createElement("span");
      span.className = `${visuallyHidden} ${MATCH_CLASS}`;
      span.textContent = ` (${document.querySelector("table[data-ability-match]")?.getAttribute("data-ability-match")})`;
      cell.append(span);
    } else if (!match) {
      label?.remove();
    }
  }
}

/** Puts the rows of the view in the table, in order, and updates the header and ability marks. */
export function applyRows(view: RecipesView, rows: RowEntry[]) {
  const table = document.querySelector("table[data-recipe-table]");
  if (!table) return;
  const abilities = new Set(view.abilities);
  for (const row of rows) markAbilities(row, abilities);
  const current = [...table.querySelectorAll("tbody[data-recipe]")];
  const same =
    current.length === rows.length &&
    rows.every((row, index) => current[index] === row.body);
  // A moved element loses the focus, so the rows move only when the view changes their order.
  if (!same) {
    const focused = document.activeElement;
    for (const body of current) body.remove();
    const fragment = document.createDocumentFragment();
    for (const row of rows) fragment.append(row.body);
    table.append(fragment);
    if (focused instanceof HTMLElement && focused !== document.activeElement) {
      focused.focus({ preventScroll: true });
    }
  }
  for (const th of table.querySelectorAll<HTMLElement>("th[data-sort-key]")) {
    if (th.dataset.sortKey === view.sort.key) {
      th.setAttribute(
        "aria-sort",
        view.sort.direction === 1 ? "ascending" : "descending",
      );
    } else {
      th.removeAttribute("aria-sort");
    }
  }
  // The saved view is on the page: page-ready.ts waits for this mark.
  table.setAttribute("data-ready", "");
}
