import { EMPTY_INVENTORY, parseInventory } from "./inventory";
import { createLocalStore, useLocalStore } from "./local-store";

const store = createLocalStore(
  "kh-bbs-utils.inventory.v1",
  parseInventory,
  EMPTY_INVENTORY,
);

export const setInventory = store.set;

export function useInventory() {
  return useLocalStore(store);
}
