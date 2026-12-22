import { createContext } from "preact";
import { useContext } from "preact/hooks";
import type {
  CharacterId,
  CommandCategory,
  CommandId,
  PercentageByCharacter,
  SkillId,
  SkillIngredientId,
  SkillTypeId,
} from "@/data/types";
import type { UI_ES } from "@/ui-strings";

// Only type imports from src/data: a value import puts the enums of all commands into the browser bundle.

export type UiKey = keyof typeof UI_ES;

/** The CSS heights of the portraits: the character buttons, and the badges and pills in a text. */
export const PORTRAIT_HEIGHT = { large: 32, small: 20 } as const;
export type PortraitHeight =
  (typeof PORTRAIT_HEIGHT)[keyof typeof PORTRAIT_HEIGHT];

/** A portrait at one CSS height, with the files for 1x and 2x screens. */
export interface PortraitImage {
  avifSrcset: string;
  webpSrcset: string;
  // PNG: for browsers without AVIF and WebP.
  src: string;
  srcset: string;
  width: number;
  height: number;
}

/** The text and data that the recipe components show, in the language of the page. */
export interface Names {
  lang: string;
  ui: Partial<Record<UiKey, string>>;
  commands: Record<CommandId, string>;
  commandCategory: Record<CommandId, CommandCategory>;
  categories: Record<CommandCategory, string>;
  characters: Record<CharacterId, string>;
  portraits: Record<CharacterId, PortraitImage>;
  crystals: Record<SkillIngredientId, string>;
  skills: Record<SkillId, string>;
  // The maximum level of each ability; other commands have no maximum.
  maxCounts: Partial<Record<CommandId, number>>;
}

export function maxCount(names: Names, command: CommandId) {
  return names.maxCounts[command] ?? Number.POSITIVE_INFINITY;
}

/** A recipe in a recipe tree. The tree data (tree.json) has the recipes of each result. */
export interface TreeRecipe {
  id: string;
  result: CommandId;
  ingredients: readonly [CommandId, CommandId];
  percentage: PercentageByCharacter;
  conflict?: string;
  skillType?: SkillTypeId;
  // The skill of each crystal, in the order of `crystalIds`.
  skills?: SkillId[];
}

export type TreeRecipes = Partial<Record<CommandId, TreeRecipe[]>>;

/** The data of the recipe trees of a character, for the selected low option. */
export interface CharacterTree {
  character: CharacterId;
  crystalIds: SkillIngredientId[];
  lowLimit: number;
  // Fewest melds to make each command, without and with the recipes below the low limit.
  minMelds: {
    normal: Partial<Record<CommandId, number>>;
    low: Partial<Record<CommandId, number>>;
  };
  // The recipes below the low limit, for each result.
  hiddenCount: Partial<Record<CommandId, number>>;
}

export interface TreeData {
  names: Names;
  recipes: TreeRecipes;
  character?: CharacterTree;
}

/** Puts the values into a template of src/ui-strings.ts, such as "Recetas: {{count}}". */
export function format(
  template: string | undefined,
  values: Record<string, string | number> = {},
) {
  return (template ?? "").replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    String(values[key] ?? ""),
  );
}

// Each island and each static render sets the context, so the empty default is never read.
export const NamesContext = createContext<Names>(undefined as unknown as Names);

export function useNames() {
  return useContext(NamesContext);
}

/** What a mounted tree reads: the data and the low option when it was mounted. */
export interface TreeState {
  recipes: TreeRecipes;
  character?: CharacterTree;
  low: boolean;
}

export const TreeContext = createContext<TreeState>(
  undefined as unknown as TreeState,
);

export function useTree() {
  return useContext(TreeContext);
}

/** The text of the inventory controls, in the page once, for inventory-dom.ts. */
export interface InventoryText {
  countLabel: string;
  levelLabel: string;
  levelValue: string;
}
