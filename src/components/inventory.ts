// The inventory of each character, in localStorage, with the key and format of src/meld/inventory.ts.
// Plain TypeScript: the static rows need it, and they must not wait for a framework.

export interface CharacterInventory {
  commands: Record<string, number>;
  crystals: Record<string, number>;
}

type AllInventories = Record<string, CharacterInventory>;

const STORAGE_KEY = "kh-bbs-utils.inventory.v1";
const EMPTY: CharacterInventory = { commands: {}, crystals: {} };

function counts(value: unknown): Record<string, number> {
  if (typeof value !== "object" || value === null) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([, count]) => Number.isInteger(count) && (count as number) > 0,
    ),
  ) as Record<string, number>;
}

function readAll(): AllInventories {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    if (typeof value !== "object" || value === null) return {};
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([id, raw]) => {
        const inventory = (raw ?? {}) as Record<string, unknown>;
        return [
          id,
          {
            commands: counts(inventory.commands),
            crystals: counts(inventory.crystals),
          },
        ];
      }),
    );
  } catch {
    return {};
  }
}

let all: AllInventories | undefined;
const listeners = new Set<
  (
    next: CharacterInventory,
    previous: CharacterInventory,
    character: string,
  ) => void
>();

export function getInventory(character: string): CharacterInventory {
  all ??= readAll();
  return all[character] ?? EMPTY;
}

function notify(previous: AllInventories, next: AllInventories) {
  for (const character of new Set([
    ...Object.keys(previous),
    ...Object.keys(next),
  ])) {
    const before = previous[character] ?? EMPTY;
    const after = next[character] ?? EMPTY;
    if (before === after) continue;
    for (const listener of listeners) listener(after, before, character);
  }
}

export function updateInventory(
  character: string,
  update: (inventory: CharacterInventory) => CharacterInventory,
) {
  const previous = { ...allInventories() };
  all = { ...previous, [character]: update(getInventory(character)) };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Private mode or a full storage: the change stays only in this page.
  }
  notify(previous, all);
}

/** The inventories of all characters, as the export file and the link have them. */
export function allInventories(): AllInventories {
  all ??= readAll();
  return all;
}

/** Replaces the inventories of all characters (an imported file or link). */
export function replaceAllInventories(next: AllInventories) {
  const previous = { ...allInventories() };
  all = { ...next };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Private mode or a full storage: the change stays only in this page.
  }
  notify(previous, all);
}

/** Calls `listener` after each change, also from other tabs. Returns the function that stops it. */
export function subscribe(
  listener: (
    next: CharacterInventory,
    previous: CharacterInventory,
    character: string,
  ) => void,
) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    const previous = all ?? readAll();
    all = readAll();
    notify(previous, all);
  });
}

/** The inventory keys of the controls: "command:<id>" or "crystal:<id>". */
export function countOf(inventory: CharacterInventory, key: string): number {
  const [kind, id] = key.split(":");
  const group = kind === "crystal" ? inventory.crystals : inventory.commands;
  return group[id] ?? 0;
}

export function withCount(
  inventory: CharacterInventory,
  key: string,
  count: number,
): CharacterInventory {
  const [kind, id] = key.split(":");
  const field = kind === "crystal" ? "crystals" : "commands";
  const group = { ...inventory[field] };
  if (count > 0) group[id] = count;
  else delete group[id];
  return { ...inventory, [field]: group };
}

/** All the keys that have a count in the inventory. */
export function ownedKeys(inventory: CharacterInventory): string[] {
  return [
    ...Object.keys(inventory.commands).map((id) => `command:${id}`),
    ...Object.keys(inventory.crystals).map((id) => `crystal:${id}`),
  ];
}

/** The ingredients that the inventory does not have enough copies of. */
export function missingIngredients(
  inventory: CharacterInventory,
  ingredients: readonly string[],
): string[] {
  const needed = new Map<string, number>();
  for (const id of ingredients) needed.set(id, (needed.get(id) ?? 0) + 1);
  return [...needed]
    .filter(([id, count]) => (inventory.commands[id] ?? 0) < count)
    .map(([id]) => id);
}
