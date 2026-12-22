import { effect } from "@preact/signals";
import {
  allInventories,
  type CharacterInventory,
  getInventory,
  replaceAllInventories,
  subscribe,
  updateInventory,
} from "./inventory";
import { inventoryView, updateInventoryView } from "./inventory-view";
import { onPageLoad, pageCharacter, pageJson } from "./page-state";

// The "Inventario" panel of src/components/InventoryPanel.astro. The rows of all commands are
// static; this script filters them, runs the actions (export, import, link, clear) and shows the
// status. The counts are painted by inventory-dom.ts.

/** The text of the actions, in the page once. */
export interface InventoryPanelText {
  importError: string;
  importConfirm: string;
  importDone: string;
  linkCopied: string;
  copyFailed: string;
  clearConfirm: string;
}

function setup(panel: HTMLElement) {
  const character = pageCharacter();
  if (!character) return;
  const text = pageJson<InventoryPanelText>("inventory-panel-text", {
    importError: "",
    importConfirm: "",
    importDone: "",
    linkCopied: "",
    copyFailed: "",
    clearConfirm: "",
  });
  const search = panel.querySelector<HTMLInputElement>(
    "[data-inventory-search]",
  );
  const onlyOwned = panel.querySelector<HTMLInputElement>("[data-only-owned]");
  const typeButtons = [
    ...panel.querySelectorAll<HTMLButtonElement>("[data-category-tab]"),
  ];
  const groups = [
    ...panel.querySelectorAll<HTMLElement>("section[data-category]"),
  ];
  const noResults = panel.querySelector<HTMLElement>("[data-no-results]");
  const statusText = panel.querySelector<HTMLElement>("[data-status-text]");
  const linkField = panel.querySelector<HTMLInputElement>("[data-link-field]");

  function apply() {
    const view = inventoryView().value;
    const inventory = getInventory(character ?? "");
    const needle = view.search.trim().toLowerCase();
    let shownGroups = 0;
    for (const group of groups) {
      let shown = 0;
      const inType =
        view.category === null || group.dataset.category === view.category;
      for (const row of group.querySelectorAll<HTMLElement>(
        "li[data-command]",
      )) {
        const visible =
          inType &&
          (!view.onlyOwned ||
            (inventory.commands[row.dataset.command ?? ""] ?? 0) > 0) &&
          (row.dataset.search ?? "").includes(needle);
        row.hidden = !visible;
        if (visible) shown += 1;
      }
      group.hidden = shown === 0;
      const count = group.querySelector("[data-group-count]");
      if (count) count.textContent = `(${shown})`;
      if (shown > 0) shownGroups += 1;
    }
    if (noResults) noResults.hidden = shownGroups > 0;
    for (const button of typeButtons) {
      const category = button.dataset.categoryTab || null;
      button.setAttribute("aria-pressed", String(category === view.category));
    }
    if (search && search.value !== view.search) search.value = view.search;
    if (onlyOwned) onlyOwned.checked = view.onlyOwned;
  }

  function showStatus(message: string, link?: string) {
    if (statusText) {
      statusText.textContent = message;
      statusText.hidden = false;
    }
    if (linkField) {
      linkField.hidden = link === undefined;
      linkField.value = link ?? "";
    }
  }

  search?.addEventListener("input", () =>
    updateInventoryView({ search: search.value }),
  );
  onlyOwned?.addEventListener("change", () =>
    updateInventoryView({ onlyOwned: onlyOwned.checked }),
  );
  for (const button of typeButtons) {
    button.addEventListener("click", () =>
      updateInventoryView({ category: button.dataset.categoryTab || null }),
    );
  }
  linkField?.addEventListener("focus", () => linkField.select());

  panel
    .querySelector("[data-action='export']")
    ?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(allInventories(), null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "kh-bbs-inventory.json";
      link.click();
      URL.revokeObjectURL(url);
    });

  const fileInput = panel.querySelector<HTMLInputElement>(
    "[data-action='import']",
  );
  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    fileInput.value = "";
    if (!file) return;
    const { parseInventory } = await import("@/meld/inventory");
    let parsed: ReturnType<typeof parseInventory> = null;
    try {
      parsed = parseInventory(JSON.parse(await file.text()));
    } catch {
      parsed = null;
    }
    if (!parsed) {
      showStatus(text.importError);
      return;
    }
    if (!window.confirm(text.importConfirm)) return;
    replaceAllInventories(parsed as Record<string, CharacterInventory>);
    showStatus(text.importDone);
  });

  panel
    .querySelector("[data-action='copy']")
    ?.addEventListener("click", async () => {
      const { inventoryToHash } = await import("@/meld/inventory");
      const { origin, pathname, search: query } = window.location;
      const inventories = allInventories() as Parameters<
        typeof inventoryToHash
      >[0];
      const link = `${origin}${pathname}${query}${inventoryToHash(inventories)}`;
      try {
        await navigator.clipboard.writeText(link);
        showStatus(text.linkCopied);
      } catch {
        showStatus(text.copyFailed, link);
      }
    });

  panel
    .querySelector("[data-action='clear']")
    ?.addEventListener("click", () => {
      if (!window.confirm(text.clearConfirm)) return;
      updateInventory(character, () => ({ commands: {}, crystals: {} }));
    });

  const stopEffect = effect(apply);
  const stopInventory = subscribe((_next, _previous, changed) => {
    if (changed === character && inventoryView().value.onlyOwned) apply();
  });
  // The ClientRouter removes the panel with the old <body>.
  document.addEventListener(
    "astro:after-swap",
    () => {
      stopEffect();
      stopInventory();
    },
    { once: true },
  );
  panel.setAttribute("data-ready", "");
}

onPageLoad(() => {
  const panel = document.querySelector<HTMLElement>("[data-inventory-panel]");
  if (panel) setup(panel);
});
