import { CommandCategory, CommandId } from "./types";

export const ABILITY_MAX_LEVEL = {
  [CommandId.atraccion]: 5,
  [CommandId.premiosVtUp]: 3,
  [CommandId.premiosNexoUp]: 3,
  [CommandId.buenaSuerte]: 5,
  [CommandId.vtUp]: 3,
  [CommandId.piroUp]: 3,
  [CommandId.hieloUp]: 3,
  [CommandId.electroUp]: 3,
  [CommandId.curaUp]: 3,
  [CommandId.objetosUp]: 3,
  [CommandId.ataqueVeloz]: 5,
  [CommandId.prisaMagica]: 5,
  [CommandId.comboFinalUp]: 2,
  [CommandId.golpeFinalUp]: 2,
  [CommandId.barreraPiro]: 2,
  [CommandId.barreraHielo]: 2,
  [CommandId.barreraElectro]: 2,
  [CommandId.barreraOscura]: 2,
  [CommandId.ultrarrecarga]: 1,
  [CommandId.defensor]: 1,
  [CommandId.comboPlus]: 3,
  [CommandId.comboAereoPlus]: 3,
  [CommandId.extraExp]: 1,
  [CommandId.expAlAndar]: 1,
  [CommandId.aspirarDano]: 1,
  [CommandId.ultimoEstertor]: 1,
  [CommandId.unaVezMas]: 1,
  [CommandId.libra]: 1,
  [CommandId.hojaSana]: 1,
} as const satisfies Partial<Record<CommandId, number>>;

/** Command types that are never meld ingredients, so the inventory does not track them. */
export const UNTRACKED_CATEGORIES: ReadonlySet<CommandCategory> = new Set([
  CommandCategory.item,
  CommandCategory.support,
  CommandCategory.dLink,
  CommandCategory.finish,
  CommandCategory.shotlock,
]);
