import { signal } from "@preact/signals";
import { pageCharacter, perPage } from "./page-state";
import { readView, saveView } from "./view-storage";

// The filters of the command list in the "Inventario" tab (R30d), saved for each character (R35) in
// the format of src/meld/view-state.ts. inventory-panel.ts applies them to the static rows; the
// combobox island reads the type.

export interface InventoryView {
  search: string;
  onlyOwned: boolean;
  // null: the "Comandos" tab, all types.
  category: string | null;
}

const DEFAULT_VIEW: InventoryView = {
  search: "",
  onlyOwned: false,
  category: null,
};
function savedView(
  character: string,
  categories: readonly string[],
): InventoryView {
  const saved = readView("inventory", character) ?? {};
  return {
    search: typeof saved.search === "string" ? saved.search : "",
    onlyOwned: saved.onlyOwned === true,
    category:
      categories.find((category) => category === saved.category) ?? null,
  };
}

const pageView = perPage(() => {
  if (typeof document === "undefined") return signal(DEFAULT_VIEW);
  const character = pageCharacter();
  const categories = [
    ...document.querySelectorAll<HTMLElement>("[data-category-tab]"),
  ].map((button) => button.dataset.categoryTab ?? "");
  return signal<InventoryView>(
    character ? savedView(character, categories) : DEFAULT_VIEW,
  );
});

/** The view of the page; a component that reads it renders again when it changes. */
export const inventoryView = () => pageView();

export function updateInventoryView(patch: Partial<InventoryView>) {
  const character = pageCharacter();
  const view = pageView();
  const next = { ...view.value, ...patch };
  view.value = next;
  if (!character) return;
  saveView("inventory", character, next);
}
