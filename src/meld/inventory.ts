import {
  ALL_CHARACTER_IDS,
  CharacterId,
  CommandId,
  SkillIngredientId,
} from "@/data/types";
import { maxCount } from "@/meld/abilities";
import type { Recipe } from "./recipes";

export interface CharacterInventory {
  commands: Partial<Record<CommandId, number>>;
  crystals: Partial<Record<SkillIngredientId, number>>;
}

export type Inventory = Record<CharacterId, CharacterInventory>;

const EMPTY_CHARACTER_INVENTORY: CharacterInventory = {
  commands: {},
  crystals: {},
};

export const EMPTY_INVENTORY: Inventory = {
  [CharacterId.aqua]: EMPTY_CHARACTER_INVENTORY,
  [CharacterId.terra]: EMPTY_CHARACTER_INVENTORY,
  [CharacterId.ventus]: EMPTY_CHARACTER_INVENTORY,
};

function withCount<K extends string>(
  counts: Partial<Record<K, number>>,
  key: K,
  delta: number,
  max = Number.POSITIVE_INFINITY,
): Partial<Record<K, number>> {
  const next = { ...counts };
  const count = Math.min(max, Math.max(0, (counts[key] ?? 0) + delta));
  if (count === 0) delete next[key];
  else next[key] = count;
  return next;
}

export function changeCommandCount(
  inventory: CharacterInventory,
  command: CommandId,
  delta: number,
): CharacterInventory {
  return {
    ...inventory,
    // Abilities stop at their maximum level.
    commands: withCount(inventory.commands, command, delta, maxCount(command)),
  };
}

export function changeCrystalCount(
  inventory: CharacterInventory,
  crystal: SkillIngredientId,
  delta: number,
): CharacterInventory {
  return {
    ...inventory,
    crystals: withCount(inventory.crystals, crystal, delta),
  };
}

// The ingredients that the inventory does not have enough copies of.
export function missingIngredients(
  inventory: CharacterInventory,
  recipe: Recipe,
): CommandId[] {
  const [first, second] = recipe.ingredients;
  const needed = new Map<CommandId, number>([[first, 1]]);
  needed.set(second, (needed.get(second) ?? 0) + 1);
  return [...needed]
    .filter(([command, count]) => (inventory.commands[command] ?? 0) < count)
    .map(([command]) => command);
}

export function applyMeld(
  inventory: CharacterInventory,
  recipe: Recipe,
  crystal: SkillIngredientId | null,
): CharacterInventory {
  let next = inventory;
  for (const ingredient of recipe.ingredients) {
    next = changeCommandCount(next, ingredient, -1);
  }
  next = changeCommandCount(next, recipe.result, 1);
  if (crystal) next = changeCrystalCount(next, crystal, -1);
  return next;
}

const COMMAND_IDS = new Set<string>(Object.values(CommandId));
const CRYSTAL_IDS = new Set<string>(Object.values(SkillIngredientId));

function parseCounts<K extends string>(
  value: unknown,
  validKeys: ReadonlySet<string>,
): Partial<Record<K, number>> | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }
  const counts: Partial<Record<K, number>> = {};
  for (const [key, count] of Object.entries(value)) {
    if (!validKeys.has(key)) continue;
    if (!Number.isInteger(count) || (count as number) < 0) return null;
    if ((count as number) > 0) counts[key as K] = count as number;
  }
  return counts;
}

// Returns null when the value is not a valid inventory. Unknown command names are ignored.
export function parseInventory(value: unknown): Inventory | null {
  if (typeof value !== "object" || value === null) return null;
  const inventory = { ...EMPTY_INVENTORY };
  for (const character of ALL_CHARACTER_IDS) {
    const raw = (value as Record<string, unknown>)[character];
    if (raw === undefined) continue;
    if (typeof raw !== "object" || raw === null) return null;
    const commands = parseCounts<CommandId>(
      (raw as Record<string, unknown>).commands ?? {},
      COMMAND_IDS,
    );
    const crystals = parseCounts<SkillIngredientId>(
      (raw as Record<string, unknown>).crystals ?? {},
      CRYSTAL_IDS,
    );
    if (!commands || !crystals) return null;
    inventory[character] = { commands, crystals };
  }
  return inventory;
}

function toBase64Url(text: string) {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(value: string) {
  const binary = atob(value.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(
    Uint8Array.from(binary, (char) => char.charCodeAt(0)),
  );
}

export const INVENTORY_HASH_PREFIX = "#inventory=";

export function inventoryToHash(inventory: Inventory) {
  return INVENTORY_HASH_PREFIX + toBase64Url(JSON.stringify(inventory));
}

export function inventoryFromHash(hash: string): Inventory | null {
  if (!hash.startsWith(INVENTORY_HASH_PREFIX)) return null;
  try {
    return parseInventory(
      JSON.parse(fromBase64Url(hash.slice(INVENTORY_HASH_PREFIX.length))),
    );
  } catch {
    return null;
  }
}
