import { format, type InventoryText } from "../lib/names";
import {
  countOf,
  getInventory,
  ownedKeys,
  subscribe,
  updateInventory,
  withCount,
} from "./inventory";
import {
  loadTree,
  onPageLoad,
  pageCharacter,
  pageJson,
  perPage,
} from "./page-state";
import pill from "./pill.module.css";

// One controller for all the inventory controls of the page: the static rows, the trees and the
// meld dialog. The controls render the empty inventory (pill.tsx); this module paints the counts
// and gets the clicks with one listener for each event type.

const inventoryText = perPage(() =>
  pageJson<InventoryText>("inventory-text", {
    countLabel: "",
    levelLabel: "",
    levelValue: "",
  }),
);

const maxOf = (element: HTMLElement) =>
  element.dataset.max ? Number(element.dataset.max) : Number.POSITIVE_INFINITY;

function part(root: HTMLElement, name: string) {
  return root.querySelector<HTMLElement>(`[data-p="${name}"]`);
}

function paintElement(element: HTMLElement, count: number) {
  const max = maxOf(element);
  const text = inventoryText();
  switch (element.dataset.p) {
    case "pill":
      element.toggleAttribute("data-owned", count > 0);
      break;
    case "group": {
      const name = element.dataset.name ?? "";
      const label = Number.isFinite(max)
        ? format(text.levelLabel, { name, count, max })
        : format(text.countLabel, { name, count });
      element.setAttribute("aria-label", label);
      const labelText = part(element, "label");
      if (labelText) labelText.textContent = label;
      const number = part(element, "number");
      if (number) number.textContent = String(count);
      part(element, "dots")?.style.setProperty("--level", String(count));
      const output = part(element, "output");
      if (output) output.className = count > 0 ? pill.countOwned : pill.count;
      const minus = part(element, "minus") as HTMLButtonElement | null;
      if (minus) minus.disabled = count === 0;
      const plus = part(element, "plus") as HTMLButtonElement | null;
      if (plus) plus.disabled = count >= max;
      break;
    }
    case "switch": {
      element.setAttribute("aria-checked", String(count > 0));
      const mark = part(element, "mark");
      if (mark) {
        mark.toggleAttribute("data-on", count > 0);
        mark.textContent = count > 0 ? "✓" : "";
      }
      break;
    }
    case "slider":
      element.setAttribute("aria-valuenow", String(count));
      element.setAttribute(
        "aria-valuetext",
        format(text.levelValue, { count, max }),
      );
      element.style.setProperty("--level", String(count));
      element.toggleAttribute("data-owned", count > 0);
      break;
    case "stack":
      element.toggleAttribute("data-complete", count >= max);
      break;
  }
}

function paintKey(key: string, count: number, root: ParentNode = document) {
  for (const element of root.querySelectorAll<HTMLElement>(
    `[data-inv="${key}"]`,
  )) {
    paintElement(element, count);
  }
}

/** Paints the controls under `root` with the current inventory. New controls show the empty inventory. */
export function paintWithin(root: ParentNode) {
  const character = pageCharacter();
  if (!character) return;
  const inventory = getInventory(character);
  const owned = new Set(ownedKeys(inventory));
  if (owned.size === 0) return;
  // One pass over the controls: a query for each owned key reads the whole page again each time.
  for (const element of root.querySelectorAll<HTMLElement>("[data-inv]")) {
    const key = element.dataset.inv ?? "";
    if (owned.has(key)) paintElement(element, countOf(inventory, key));
  }
}

function setCount(key: string, next: (count: number) => number, max: number) {
  const character = pageCharacter();
  if (!character) return;
  updateInventory(character, (inventory) =>
    withCount(
      inventory,
      key,
      Math.max(0, Math.min(max, next(countOf(inventory, key)))),
    ),
  );
}

const LEVEL_KEYS: Record<string, (count: number, max: number) => number> = {
  ArrowRight: (count) => count + 1,
  ArrowUp: (count) => count + 1,
  ArrowLeft: (count) => count - 1,
  ArrowDown: (count) => count - 1,
  Home: () => 0,
  End: (_, max) => max,
};

function onClick(event: MouseEvent) {
  const target = event.target as Element | null;
  // Only the parts that act: a click on the ✓ mark is a click on its switch.
  const control = target?.closest<HTMLElement>(
    '[data-p="minus"], [data-p="plus"], [data-p="switch"], [data-p="slider"], [data-meld]',
  );
  if (!control) return;
  if (control.dataset.meld) {
    void openMeld(control.dataset.meld);
    return;
  }
  const root = control.closest<HTMLElement>("[data-inv]");
  const key = root?.dataset.inv;
  if (!root || !key) return;
  switch (control.dataset.p) {
    case "minus":
      setCount(key, (count) => count - 1, maxOf(root));
      break;
    case "plus":
      setCount(key, (count) => count + 1, maxOf(root));
      break;
    case "switch":
      setCount(key, (count) => (count > 0 ? 0 : 1), 1);
      break;
    case "slider": {
      // The circles are drawn by CSS on ::before, so the click position gives the circle.
      const max = maxOf(control);
      const slot =
        Number.parseFloat(getComputedStyle(control, "::before").width) / max;
      const x = event.clientX - control.getBoundingClientRect().left;
      const level = Math.floor(x / slot) + 1;
      if (level > max) return;
      setCount(key, (count) => (level <= count ? level - 1 : level), max);
      break;
    }
  }
}

function onKeyDown(event: KeyboardEvent) {
  const slider = (event.target as Element | null)?.closest<HTMLElement>(
    '[data-p="slider"]',
  );
  const next = LEVEL_KEYS[event.key];
  const key = slider?.dataset.inv;
  if (!slider || !next || !key) return;
  event.preventDefault();
  const max = maxOf(slider);
  setCount(key, (count) => next(count, max), max);
}

async function openMeld(recipeId: string) {
  const [{ openMeldDialog }, tree] = await Promise.all([
    import("./meld-dialog"),
    loadTree(),
  ]);
  openMeldDialog(tree, recipeId);
}

if (typeof document !== "undefined") {
  onPageLoad(() => paintWithin(document));
  subscribe((next, previous, changed) => {
    if (changed !== pageCharacter()) return;
    for (const key of new Set([...ownedKeys(next), ...ownedKeys(previous)])) {
      const count = countOf(next, key);
      if (count !== countOf(previous, key)) paintKey(key, count);
    }
  });
  document.addEventListener("click", onClick);
  document.addEventListener("keydown", onKeyDown);
}
