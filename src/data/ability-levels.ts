import { CommandCategory, type CommandId } from "./types";

export const ABILITY_MAX_LEVEL: Readonly<Partial<Record<CommandId, number>>> =
  {};

/** Command types that are never meld ingredients, so the inventory does not track them. */
export const UNTRACKED_CATEGORIES: ReadonlySet<CommandCategory> = new Set([
  CommandCategory.item,
  CommandCategory.support,
  CommandCategory.dLink,
  CommandCategory.finish,
  CommandCategory.shotlock,
]);
