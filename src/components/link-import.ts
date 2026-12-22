import { type CharacterInventory, replaceAllInventories } from "./inventory";
import { onPageLoad } from "./page-state";

// R20b: an inventory in the URL hash (a copied link) asks once if it must replace the saved inventory.

onPageLoad(async () => {
  const dialog = document.querySelector<HTMLDialogElement>(
    "dialog[data-link-import]",
  );
  if (!dialog || !window.location.hash.startsWith("#inventory=")) return;
  const { inventoryFromHash } = await import("@/meld/inventory");
  const inventory = inventoryFromHash(window.location.hash);
  if (!inventory) return;
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", pathname + search);
  dialog.addEventListener(
    "close",
    () => {
      if (dialog.returnValue === "replace") {
        replaceAllInventories(inventory as Record<string, CharacterInventory>);
      }
    },
    { once: true },
  );
  dialog.showModal();
});
