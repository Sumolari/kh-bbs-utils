// Runs only at build time: it reads all the recipe data, so no island may import it.
import { getImage } from "astro:assets";
import aquaPortrait from "@/assets/characters/aqua.png";
import terraPortrait from "@/assets/characters/terra.png";
import ventusPortrait from "@/assets/characters/ventus.png";
import { ABILITY_MAX_LEVEL } from "@/data/ability-levels";
import { COMMAND_CATEGORIES } from "@/data/command-categories";
import {
  ALL_CHARACTER_IDS,
  ALL_SKILL_INGREDIENT_IDS,
  type CharacterId,
  CommandCategory,
  type CommandId,
  type MeldConflictDetail,
  type PercentageByCharacter,
  type SkillId,
  type SkillIngredientId,
} from "@/data/types";
import { dictionaryFor } from "@/dictionary";
import type { Language } from "@/i18n";
import { getMeldData, LOW_PERCENTAGE_LIMIT } from "@/meld/character-data";
import { crystalInitials } from "@/meld/crystal-initials";
import {
  ALL_RECIPES,
  bestChance,
  conflictFor,
  RECIPES_BY_RESULT,
  type Recipe,
} from "@/meld/recipes";
import { skillFor } from "@/meld/skills";
import {
  format,
  type InventoryText,
  type Names,
  type TreeData,
  type TreeRecipe,
  type UiKey,
} from "./names";

export { LANGUAGES, type Language } from "@/i18n";

type Dictionary = ReturnType<typeof dictionaryFor>;

// The text that the recipe trees need in the browser.
const TREE_UI_KEYS = [
  "chance",
  "allCharacters",
  "allCharactersLabel",
  "repeats",
  "repeatsTitle",
  "expand",
  "collapse",
  "recipesOf",
  "conflictSummary",
  "noAbilities",
  "colChance",
  "hiddenLow",
  "countLabel",
  "levelLabel",
  "levelValue",
  "removeOne",
  "addOne",
  "abilityOwned",
  "skillsByCrystal",
  "skillType",
  "noSkillShotlock",
  "meld",
  "formulaPlus",
  "formulaGives",
  "whichCrystal",
  "noCrystal",
  "youHave",
  "missingWarning",
  "cancel",
  "confirm",
] as const satisfies readonly UiKey[];

function pick<K extends string>(
  source: Record<string, string>,
  keys: readonly K[],
) {
  return Object.fromEntries(keys.map((key) => [key, source[key]])) as Record<
    K,
    string
  >;
}

// In-game portraits from Kingdom Hearts Birth by Sleep (© Square Enix, Disney), from khwiki.com
// "<Name> Sprite KHBBS.png".
const PORTRAIT_FILES = {
  aqua: aquaPortrait,
  terra: terraPortrait,
  ventus: ventusPortrait,
} as const satisfies Record<CharacterId, ImageMetadata>;

/** A portrait in the widths for 1x and 2x screens. The CSS sets its height, so `sizes` is that height. */
export interface PortraitImage {
  src: string;
  srcset: string;
  width: number;
  height: number;
}

const portraitCache = new Map<
  number,
  Promise<Record<CharacterId, PortraitImage>>
>();

/** The portraits for a size in CSS pixels: 32, the size of the character buttons, is the default. */
export function portraitsFor(size = 32) {
  let portraits = portraitCache.get(size);
  if (!portraits) {
    portraits = Promise.all(
      ALL_CHARACTER_IDS.map(async (character) => {
        const file = PORTRAIT_FILES[character];
        const image = await getImage({
          src: file,
          format: "png",
          widths: [size, size * 2],
          sizes: `${size}px`,
        });
        const height = Math.round((file.height / file.width) * size);
        return [
          character,
          {
            src: image.src,
            srcset: image.srcSet.attribute,
            width: size,
            height,
          },
        ] as const;
      }),
    ).then(
      (entries) =>
        Object.fromEntries(entries) as Record<CharacterId, PortraitImage>,
    );
    portraitCache.set(size, portraits);
  }
  return portraits;
}

async function namesFor(dictionary: Dictionary): Promise<Names> {
  const portraits = await portraitsFor();
  return {
    lang: dictionary.lang,
    ui: pick(dictionary.ui, TREE_UI_KEYS),
    commands: dictionary.commands,
    commandCategory: COMMAND_CATEGORIES,
    categories: dictionary.categories,
    characters: dictionary.character,
    portraits: Object.fromEntries(
      ALL_CHARACTER_IDS.map((id) => [id, portraits[id].src]),
    ) as Record<CharacterId, string>,
    crystals: dictionary.crystals,
    skills: dictionary.skills,
    maxCounts: ABILITY_MAX_LEVEL,
  };
}

// Where the ⚠ mark goes for each kind of unconfirmed data (the same as recipe-rows.tsx).
export type ConflictCell = "result" | "ingredients" | "chance" | "abilities";
const CONFLICT_CELL: Record<MeldConflictDetail["kind"], ConflictCell> = {
  type: "abilities",
  percentage: "chance",
  characters: "chance",
  ingredients: "ingredients",
  singleSource: "result",
};

// The text of ConflictMark in recipe-parts.tsx.
function conflictText(recipe: Recipe, d: Dictionary): string | undefined {
  const conflict = conflictFor(recipe);
  if (!conflict) return undefined;
  const t = (key: UiKey, values?: Record<string, string>) =>
    format(d.ui[key], values);
  const percentageText = (percentage: PercentageByCharacter) =>
    ALL_CHARACTER_IDS.filter((character) => character in percentage)
      .map((character) => `${d.character[character]} ${percentage[character]}%`)
      .join(", ");

  const { detail } = conflict;
  switch (detail.kind) {
    case "type": {
      const abilities = ALL_SKILL_INGREDIENT_IDS.filter(
        (crystal) =>
          skillFor(detail.khworld, crystal) !==
          skillFor(detail.khwiki, crystal),
      )
        .map(
          (crystal) =>
            `${d.crystals[crystal]} → ${d.skills[skillFor(detail.khworld, crystal)]}`,
        )
        .join(", ");
      return `${t("conflictType", { abilities })} ${t("conflictUsesKhwiki")}`;
    }
    case "percentage":
    case "characters": {
      const values = {
        khworld: percentageText(detail.khworld),
        khwiki: percentageText(detail.khwiki),
      };
      const message =
        detail.kind === "percentage"
          ? t("conflictPercentage", values)
          : t("conflictCharacters", values);
      return `${message} ${t("conflictUsesKhwiki")}`;
    }
    case "ingredients":
      return t("conflictIngredients", {
        khwiki: detail.khwiki.map((id) => d.commands[id]).join(" + "),
      });
    case "singleSource":
      return t("conflictSingleSource");
  }
}

export interface IngredientNode {
  command: CommandId;
  // The command is the result of the row, so its tree stops here ("Se repite").
  repeats: boolean;
  // The recipes of the command, without and with the recipes below the low limit.
  count: number;
  countLow: number;
  // The recipes below the low limit (0 without a character).
  hidden: number;
}

export interface RecipeRow {
  id: string;
  // The place in ALL_RECIPES: equal sort values keep this order, as in the Next app.
  index: number;
  result: CommandId;
  ingredients: readonly [CommandId, CommandId];
  nodes: IngredientNode[];
  percentage: PercentageByCharacter;
  // The chance of the character of the page.
  chance?: number;
  conflict?: { cell: ConflictCell; text: string };
  // undefined: a shotlock recipe, without abilities.
  abilities?: { id: SkillId; label: string }[];
  sortResult: string;
  sortIngredients: string;
  sortChance: number;
}

export interface FilterOption {
  id: string;
  label: string;
  category: CommandCategory;
}

export interface FilterOptions {
  results: FilterOption[];
  ingredients: FilterOption[];
  abilities: FilterOption[];
}

function uniqueOptions<T extends string>(
  ids: Iterable<T>,
  label: (id: T) => string,
  category: (id: T) => CommandCategory,
  lang: string,
): FilterOption[] {
  return [...new Set(ids)]
    .map((id) => ({ id, label: label(id), category: category(id) }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
}

/** The recipes of the table: all of them, or the ones that the character can use (R27). */
function usableRecipes(character: CharacterId | undefined) {
  return character
    ? ALL_RECIPES.filter((recipe) => recipe.percentage[character] !== undefined)
    : ALL_RECIPES;
}

function recipeSkills(recipe: Recipe) {
  const { skillType } = recipe;
  return skillType
    ? ALL_SKILL_INGREDIENT_IDS.map((crystal) => skillFor(skillType, crystal))
    : undefined;
}

function nodeFor(
  command: CommandId,
  result: CommandId,
  character: CharacterId | undefined,
): IngredientNode {
  const repeats = command === result;
  if (!character) {
    const count = RECIPES_BY_RESULT.get(command)?.length ?? 0;
    return { command, repeats, count, countLow: count, hidden: 0 };
  }
  const normal = getMeldData(character, false);
  const low = getMeldData(character, true);
  return {
    command,
    repeats,
    count: normal.recipesByResult.get(command)?.length ?? 0,
    countLow: low.recipesByResult.get(command)?.length ?? 0,
    hidden: normal.hiddenCountByResult.get(command) ?? 0,
  };
}

function rowsFor(
  d: Dictionary,
  character: CharacterId | undefined,
): RecipeRow[] {
  const rows = ALL_RECIPES.flatMap((recipe, index): RecipeRow[] => {
    const chance = character ? recipe.percentage[character] : undefined;
    if (character && chance === undefined) return [];
    const text = conflictText(recipe, d);
    const conflict = conflictFor(recipe);
    return [
      {
        id: recipe.id,
        index,
        result: recipe.result,
        ingredients: recipe.ingredients,
        nodes: recipe.ingredients.map((command) =>
          nodeFor(command, recipe.result, character),
        ),
        percentage: recipe.percentage,
        chance,
        conflict:
          conflict && text
            ? { cell: CONFLICT_CELL[conflict.detail.kind], text }
            : undefined,
        abilities: recipeSkills(recipe)?.map((id) => ({
          id,
          label: d.skills[id],
        })),
        sortResult: d.commands[recipe.result],
        sortIngredients: recipe.ingredients
          .map((id) => d.commands[id])
          .join(" + "),
        sortChance: chance ?? bestChance(recipe),
      },
    ];
  });
  // The default sort: by result, A to Z.
  return rows.sort((a, b) => a.sortResult.localeCompare(b.sortResult, d.lang));
}

function optionsFor(
  d: Dictionary,
  character: CharacterId | undefined,
): FilterOptions {
  const usable = usableRecipes(character);
  const command = (id: CommandId) => d.commands[id];
  const category = (id: CommandId) => COMMAND_CATEGORIES[id];
  return {
    results: uniqueOptions(
      usable.map((recipe) => recipe.result),
      command,
      category,
      d.lang,
    ),
    ingredients: uniqueOptions(
      usable.flatMap((recipe) => recipe.ingredients),
      command,
      category,
      d.lang,
    ),
    abilities: uniqueOptions(
      usable.flatMap((recipe) => recipeSkills(recipe) ?? []),
      (id: SkillId) => d.skills[id],
      () => CommandCategory.ability,
      d.lang,
    ),
  };
}

export async function pageData(lang: Language, character?: CharacterId) {
  const d = dictionaryFor(lang);
  const initials = crystalInitials((id: SkillIngredientId) => d.crystals[id]);
  const inventoryText: InventoryText = {
    countLabel: d.ui.countLabel,
    levelLabel: d.ui.levelLabel,
    levelValue: d.ui.levelValue,
  };
  return {
    ui: d.ui,
    languageNames: d.language,
    characterNames: d.character,
    names: await namesFor(d),
    rows: rowsFor(d, character),
    options: optionsFor(d, character),
    lowLimit: LOW_PERCENTAGE_LIMIT,
    inventoryText,
    hiddenText: (count: number) =>
      format(d.ui.hiddenLow, { limit: LOW_PERCENTAGE_LIMIT, count }),
    crystals: ALL_SKILL_INGREDIENT_IDS.map((id) => ({
      id,
      name: d.crystals[id],
      initials: initials[id],
    })),
  };
}

function treeRecipe(recipe: Recipe, d: Dictionary): TreeRecipe {
  return {
    id: recipe.id,
    result: recipe.result,
    ingredients: recipe.ingredients,
    percentage: recipe.percentage,
    conflict: conflictText(recipe, d),
    skillType: recipe.skillType,
    skills: recipeSkills(recipe),
  };
}

export async function treeData(
  lang: Language,
  character?: CharacterId,
): Promise<TreeData> {
  const d = dictionaryFor(lang);
  const names = await namesFor(d);
  if (!character) {
    const recipes = Object.fromEntries(
      [...RECIPES_BY_RESULT].map(([result, list]) => [
        result,
        [...list]
          .sort((a, b) => bestChance(b) - bestChance(a))
          .map((recipe) => treeRecipe(recipe, d)),
      ]),
    );
    return { names, recipes };
  }
  // All the recipes of the character: the tree hides the ones below the low limit without ?low=1.
  const normal = getMeldData(character, false);
  const low = getMeldData(character, true);
  const recipes = Object.fromEntries(
    [...low.recipesByResult].map(([result, list]) => [
      result,
      list.map((recipe) => treeRecipe(recipe, d)),
    ]),
  );
  return {
    names,
    recipes,
    character: {
      character,
      crystalIds: ALL_SKILL_INGREDIENT_IDS,
      lowLimit: LOW_PERCENTAGE_LIMIT,
      minMelds: {
        normal: Object.fromEntries(normal.minMelds),
        low: Object.fromEntries(low.minMelds),
      },
      hiddenCount: Object.fromEntries(normal.hiddenCountByResult),
    },
  };
}
