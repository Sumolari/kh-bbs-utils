import { useSyncExternalStore } from "react";
import { EMPTY_INVENTORY, type Inventory, parseInventory } from "./inventory";

const STORAGE_KEY = "kh-bbs-utils.inventory.v1";

let cached: Inventory | undefined;
const listeners = new Set<() => void>();

function read(): Inventory {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return (raw && parseInventory(JSON.parse(raw))) || EMPTY_INVENTORY;
  } catch {
    return EMPTY_INVENTORY;
  }
}

function getSnapshot() {
  cached ??= read();
  return cached;
}

function getServerSnapshot() {
  return EMPTY_INVENTORY;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cached = undefined;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function setInventory(update: (inventory: Inventory) => Inventory) {
  cached = update(getSnapshot());
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cached));
  for (const listener of listeners) listener();
}

export function useInventory() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
