import {
  CharacterId,
  CommandId,
  type KhwikiOnlyRecipe,
  type MeldConflict,
  type PercentageByCharacter,
  SkillTypeId,
} from "./types";

/*
 * The meld data comes from two independent sources: khworld (Spanish names, recipes and character
 * lists) and khwiki (skill types, percentages and characters, on the page of each result command).
 * The data uses khwiki for types, percentages and characters, and khworld for the ingredients. The
 * recipes below are the ones where the sources do not agree, or where only one source has the
 * recipe. Only a game test can settle them; the tested recipes are in game-tests.ts.
 */

const ALL = (percentage: number): PercentageByCharacter => ({
  [CharacterId.aqua]: percentage,
  [CharacterId.terra]: percentage,
  [CharacterId.ventus]: percentage,
});

export const MELD_CONFLICTS: readonly MeldConflict[] = [
  {
    result: CommandId.venganza,
    ingredients: [CommandId.estocadaVeloz, CommandId.nigrobruma],
    detail: {
      kind: "percentage",
      khworld: { [CharacterId.terra]: 90 },
      khwiki: { [CharacterId.terra]: 80 },
    },
  },
  {
    result: CommandId.triplePiroPlusPlus,
    ingredients: [CommandId.piroPlus, CommandId.piroPlusPlus],
    detail: {
      kind: "percentage",
      khworld: { [CharacterId.aqua]: 95 },
      khwiki: { [CharacterId.aqua]: 90 },
    },
  },
  {
    result: CommandId.biodescarga,
    ingredients: [CommandId.ciscoVolatil, CommandId.toxis],
    // khwiki also says: "0% after obtaining Bio Barrage".
    detail: { kind: "percentage", khworld: ALL(20), khwiki: ALL(5) },
  },
  ...(
    [
      [CommandId.electroPlusPlus, CommandId.tiroMortifero, 15],
      [CommandId.electroPlusPlus, CommandId.tiroGelido, 15],
      [CommandId.electroPlusPlus, CommandId.piroPlusPlus, 15],
      [CommandId.cisco, CommandId.gravedadPlusPlus, 10],
    ] as const
  ).map(
    ([first, second, percentage]): MeldConflict => ({
      result: CommandId.lluviaMeteorica,
      ingredients: [first, second],
      detail: {
        kind: "characters",
        khworld: ALL(percentage),
        khwiki: { [CharacterId.aqua]: percentage },
      },
    }),
  ),
  ...(
    [
      [
        CommandId.hipotermia,
        CommandId.hieloPlusPlus,
        CommandId.tripleHieloPlusPlus,
      ],
    ] as const
  ).map(
    ([result, first, second]): MeldConflict => ({
      result,
      ingredients: [first, second],
      detail: { kind: "singleSource" },
    }),
  ),
];

export const KHWIKI_ONLY_RECIPES: readonly KhwikiOnlyRecipe[] = [
  {
    result: CommandId.cuartelillo,
    firstIngredient: CommandId.bloqueoTino,
    secondIngredient: CommandId.curaPlusPlus,
    skillType: SkillTypeId.type16,
    percentage: { [CharacterId.terra]: 10, [CharacterId.ventus]: 10 },
    note: "The same ingredients give Hoja afortunada at 90%.",
  },
  {
    result: CommandId.cuartelillo,
    firstIngredient: CommandId.corazaTino,
    secondIngredient: CommandId.curaPlusPlus,
    skillType: SkillTypeId.type16,
    percentage: { [CharacterId.aqua]: 10 },
    note: "The same ingredients give Hoja afortunada at 90%.",
  },
  {
    result: CommandId.piroembestida,
    firstIngredient: CommandId.furiaPirica,
    secondIngredient: CommandId.piroPlus,
    skillType: SkillTypeId.type1,
    percentage: ALL(100),
    note: "khwiki: with LV2 ingredients. With LV3 ingredients the result is Carga pírica, which is in meld-recipes.ts. The meld data has no ingredient level.",
  },
];
