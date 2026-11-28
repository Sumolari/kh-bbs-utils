import { CharacterId, type CommandId } from "@/data/types";

export const CHARACTER_COMMANDS = {
  [CharacterId.aqua]: [],
  [CharacterId.terra]: [],
  [CharacterId.ventus]: [],
} as const satisfies Record<CharacterId, readonly CommandId[]>;
