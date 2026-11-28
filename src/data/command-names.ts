import type { CommandId, LocalizableString } from "./types";
import { CommandCategory } from "./types";

// The Spanish and English name of each command and command type.

export const COMMAND_NAMES: Readonly<Record<CommandId, LocalizableString>> = {};

export const COMMAND_CATEGORY_NAMES = {
  [CommandCategory.attack]: { es: "Ataque", en: "Attack" },
  [CommandCategory.magic]: { es: "Magia", en: "Magic" },
  [CommandCategory.item]: { es: "Objeto", en: "Item" },
  [CommandCategory.support]: { es: "Apoyo", en: "Support" },
  [CommandCategory.movement]: { es: "Movimiento", en: "Movement" },
  [CommandCategory.defense]: { es: "Bloqueo", en: "Defense" },
  [CommandCategory.reprisal]: { es: "Contraataque", en: "Reprisal" },
  [CommandCategory.shotlock]: { es: "Tiro certero", en: "Shotlock" },
  [CommandCategory.dLink]: { es: "Nexo dimensional", en: "D-Link" },
  [CommandCategory.finish]: { es: "Golpe final", en: "Finish" },
  [CommandCategory.ability]: { es: "Habilidad", en: "Ability" },
} as const satisfies Record<CommandCategory, LocalizableString>;
