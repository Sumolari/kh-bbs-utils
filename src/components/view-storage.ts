// The saved views (R35), in localStorage with the key and the format of src/meld/view-state.ts:
// { recipes: { <character or "none">: view }, inventory: { <character>: view } }.

import { VIEW_STORAGE_KEY as STORAGE_KEY } from "@/meld/view-state";

type Part = "recipes" | "inventory";

function readStorage(): Record<string, unknown> {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return typeof value === "object" && value !== null ? value : {};
  } catch {
    return {};
  }
}

/** The saved view of a part and a scope, not checked yet. */
export function readView(
  part: Part,
  scope: string,
): Record<string, unknown> | undefined {
  const views = readStorage()[part] as Record<string, unknown> | undefined;
  const view = views?.[scope];
  return typeof view === "object" && view !== null
    ? (view as Record<string, unknown>)
    : undefined;
}

export function saveView(part: Part, scope: string, view: object) {
  const state = readStorage();
  const views = (state[part] ?? {}) as Record<string, unknown>;
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, [part]: { ...views, [scope]: view } }),
    );
  } catch {
    // Private mode or a full storage: the view is not saved.
  }
}
