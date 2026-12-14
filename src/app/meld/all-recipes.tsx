import { useId } from "react";
import { useTranslation } from "react-i18next";
import { Checkbox, CheckboxLink } from "@/app/ui/checkbox";
import { cx } from "@/app/ui/class-names";
import { LinkButton } from "@/app/ui/link-button";
import { Muted } from "@/app/ui/muted";
import shapes from "@/app/ui/shapes.module.css";
import { Stack } from "@/app/ui/stack";
import { VisuallyHidden, visuallyHidden } from "@/app/ui/visually-hidden";
import {
  ALL_SKILL_INGREDIENT_IDS,
  CommandCategory,
  type CommandId,
  type SkillId,
} from "@/data/types";
import { LOW_PERCENTAGE_LIMIT } from "@/meld/character-data";
import { crystalInitials } from "@/meld/crystal-initials";
import { missingIngredients } from "@/meld/inventory";
import {
  ALL_RECIPES,
  bestChance,
  conflictFor,
  type Recipe,
} from "@/meld/recipes";
import { skillFor } from "@/meld/skills";
import {
  DEFAULT_RECIPE_SORT,
  type RecipeSortKey,
  useRecipesView,
} from "@/meld/view-state";
import { type ActiveFilter, ActiveFilters } from "./active-filters";
import { CrystalGem, categoryOf } from "./badges";
import { type FilterOption, HeaderFilter } from "./header-filter";
import { useNames, useOptionalMeld } from "./meld-context";
import { RecipeRows } from "./recipe-rows";
import styles from "./recipe-table.module.css";
import { SortButton, sortState } from "./sort-button";

function uniqueOptions<T extends string>(
  ids: Iterable<T>,
  label: (id: T) => string,
  category: (id: T) => CommandCategory,
  lang: string,
): FilterOption<T>[] {
  return [...new Set(ids)]
    .map((id) => ({ id, label: label(id), category: category(id) }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
}

const abilityCategory = () => CommandCategory.ability;

// R27: every recipe. The selected character filters the rows and the percentages.
export function AllRecipes({
  showLow,
  showLowHref,
}: {
  // R11: show the recipes below the low limit in the recipe trees of the character.
  showLow: boolean;
  // The URL with the other value of showLow.
  showLowHref: string;
}) {
  const { t } = useTranslation("ui");
  const names = useNames();
  const meld = useOptionalMeld();
  const character = meld?.character;
  const captionId = useId();
  const initials = crystalInitials(names.crystal);
  const [view, updateView] = useRecipesView(character ?? "none");
  // With a character there is no success column, so its sort does not apply.
  const sort =
    character && view.sort.key === "chance" ? DEFAULT_RECIPE_SORT : view.sort;
  const results = new Set(view.results);
  const ingredients = new Set(view.ingredients);
  const abilities = new Set(view.abilities);
  const { onlyUnconfirmed, availableFirst } = view;
  const setResults = (selected: ReadonlySet<CommandId>) =>
    updateView({ results: [...selected] });
  const setIngredients = (selected: ReadonlySet<CommandId>) =>
    updateView({ ingredients: [...selected] });
  const setAbilities = (selected: ReadonlySet<SkillId>) =>
    updateView({ abilities: [...selected] });
  const setOnlyUnconfirmed = (checked: boolean) =>
    updateView({ onlyUnconfirmed: checked });
  const setAvailableFirst = (checked: boolean) =>
    updateView({ availableFirst: checked });

  const usable = character
    ? ALL_RECIPES.filter((recipe) => recipe.percentage[character] !== undefined)
    : ALL_RECIPES;

  const resultOptions = uniqueOptions(
    usable.map((recipe) => recipe.result),
    names.command,
    categoryOf,
    names.lang,
  );
  const ingredientOptions = uniqueOptions(
    usable.flatMap((recipe) => recipe.ingredients),
    names.command,
    categoryOf,
    names.lang,
  );
  const abilityOptions = uniqueOptions(
    usable.flatMap((recipe) => {
      const { skillType } = recipe;
      return skillType
        ? ALL_SKILL_INGREDIENT_IDS.map((crystal) =>
            skillFor(skillType, crystal),
          )
        : [];
    }),
    names.skill,
    abilityCategory,
    names.lang,
  );

  const hasAbility = (recipe: Recipe) => {
    const { skillType } = recipe;
    return (
      skillType !== undefined &&
      ALL_SKILL_INGREDIENT_IDS.some((crystal) =>
        abilities.has(skillFor(skillType, crystal)),
      )
    );
  };

  const sortValue = (recipe: Recipe): string | number | undefined => {
    switch (sort.key) {
      case "result":
        return names.command(recipe.result);
      case "ingredients":
        return recipe.ingredients.map(names.command).join(" + ");
      case "chance":
        return character ? recipe.percentage[character] : bestChance(recipe);
    }
  };

  const sorted = usable
    .filter(
      (recipe) =>
        (results.size === 0 || results.has(recipe.result)) &&
        (ingredients.size === 0 ||
          recipe.ingredients.some((id) => ingredients.has(id))) &&
        (abilities.size === 0 || hasAbility(recipe)) &&
        (!onlyUnconfirmed || conflictFor(recipe) !== undefined),
    )
    .map((recipe) => ({ recipe, value: sortValue(recipe) }))
    .sort((a, b) => {
      const x = a.value;
      const y = b.value;
      // Empty values always go last.
      if (x === undefined || y === undefined) {
        return x === y ? 0 : x === undefined ? 1 : -1;
      }
      const order =
        typeof x === "number" && typeof y === "number"
          ? x - y
          : String(x).localeCompare(String(y), names.lang);
      return order * sort.direction;
    })
    .map(({ recipe }) => recipe);
  // The recipes that the inventory can make now come first; each group keeps the sort order.
  const canMake = (recipe: Recipe) =>
    meld !== null && missingIngredients(meld.inventory, recipe).length === 0;
  const rows =
    availableFirst && meld
      ? [
          ...sorted.filter(canMake),
          ...sorted.filter((recipe) => !canMake(recipe)),
        ]
      : sorted;

  const onSort = (key: RecipeSortKey) =>
    updateView({
      sort: {
        key,
        direction: sort.key === key ? (sort.direction === 1 ? -1 : 1) : 1,
      },
    });

  const activeFilters: ActiveFilter[] = [
    ...[...results].map((id) => ({
      key: `result-${id}`,
      name: names.command(id),
      category: categoryOf(id),
      column: t(($) => $.colResult),
      remove: () => setResults(new Set([...results].filter((x) => x !== id))),
    })),
    ...[...ingredients].map((id) => ({
      key: `ingredient-${id}`,
      name: names.command(id),
      category: categoryOf(id),
      column: t(($) => $.colIngredients),
      remove: () =>
        setIngredients(new Set([...ingredients].filter((x) => x !== id))),
    })),
    ...[...abilities].map((id) => ({
      key: `ability-${id}`,
      name: names.skill(id),
      category: CommandCategory.ability,
      column: t(($) => $.colAbilities),
      remove: () =>
        setAbilities(new Set([...abilities].filter((x) => x !== id))),
    })),
  ];

  const clearAll = () =>
    updateView({
      results: [],
      ingredients: [],
      abilities: [],
      onlyUnconfirmed: false,
    });

  return (
    <Stack>
      <div className={styles.tableToolbar}>
        <Checkbox checked={onlyUnconfirmed} onChange={setOnlyUnconfirmed}>
          {t(($) => $.onlyUnconfirmed)}
        </Checkbox>
        {character && (
          <CheckboxLink checked={showLow} href={showLowHref}>
            {t(($) => $.showLow, { limit: LOW_PERCENTAGE_LIMIT })}
          </CheckboxLink>
        )}
        {character && (
          <Checkbox checked={availableFirst} onChange={setAvailableFirst}>
            {t(($) => $.availableFirst)}
          </Checkbox>
        )}
        <Muted as="output" aria-live="polite">
          {t(($) => $.recipeCount, { count: rows.length })}
        </Muted>
        {(activeFilters.length > 0 || onlyUnconfirmed) && (
          <LinkButton onClick={clearAll}>{t(($) => $.clearFilters)}</LinkButton>
        )}
      </div>
      <ActiveFilters filters={activeFilters} />
      <div className={cx(styles.tableFrame, shapes.chamferBox)}>
        <section
          className={cx(styles.tableScroll, shapes.chamfer)}
          aria-labelledby={captionId}
          // A scrollable region must be reachable with the keyboard.
          // biome-ignore lint/a11y/noNoninteractiveTabindex: see the comment above.
          tabIndex={0}
        >
          <table
            className={styles.table}
            data-controls={character !== undefined || undefined}
          >
            <caption id={captionId} className={visuallyHidden}>
              {t(($) => $.tabAll)}
            </caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  rowSpan={2}
                  aria-sort={sortState("result", sort)}
                >
                  <span className={styles.headerCell}>
                    <HeaderFilter
                      column={t(($) => $.colResult)}
                      options={resultOptions}
                      selected={results}
                      onChange={setResults}
                    />
                    <SortButton
                      label={t(($) => $.colResult)}
                      sortKey="result"
                      sort={sort}
                      onSort={onSort}
                    />
                  </span>
                </th>
                <th
                  scope="col"
                  rowSpan={2}
                  aria-sort={sortState("ingredients", sort)}
                >
                  <span className={styles.headerCell}>
                    <HeaderFilter
                      column={t(($) => $.colIngredients)}
                      options={ingredientOptions}
                      selected={ingredients}
                      onChange={setIngredients}
                    />
                    <SortButton
                      label={t(($) => $.colIngredients)}
                      sortKey="ingredients"
                      sort={sort}
                      onSort={onSort}
                    />
                  </span>
                </th>
                {!character && (
                  <th
                    scope="col"
                    rowSpan={2}
                    aria-sort={sortState("chance", sort)}
                  >
                    <SortButton
                      label={t(($) => $.colChance)}
                      sortKey="chance"
                      sort={sort}
                      onSort={onSort}
                    />
                  </th>
                )}
                <th
                  scope="colgroup"
                  colSpan={ALL_SKILL_INGREDIENT_IDS.length}
                  className={styles.groupHeader}
                >
                  <span className={styles.headerCell}>
                    <HeaderFilter
                      column={t(($) => $.colAbilities)}
                      options={abilityOptions}
                      selected={abilities}
                      onChange={setAbilities}
                    />
                    <span className={styles.headerLabel}>
                      {t(($) => $.colAbilities)}
                    </span>
                  </span>
                </th>
              </tr>
              <tr>
                {ALL_SKILL_INGREDIENT_IDS.map((crystal) => (
                  <th
                    key={crystal}
                    scope="col"
                    className={styles.crystalHeader}
                    data-crystal={crystal}
                    title={names.crystal(crystal)}
                  >
                    <CrystalGem
                      crystal={crystal}
                      className={styles.headerGem}
                    />
                    <span aria-hidden="true">{initials[crystal]}</span>
                    <VisuallyHidden>{names.crystal(crystal)}</VisuallyHidden>
                  </th>
                ))}
              </tr>
            </thead>
            {rows.map((recipe) => (
              <RecipeRows
                key={recipe.id}
                recipe={recipe}
                character={character}
                abilities={abilities}
              />
            ))}
          </table>
        </section>
      </div>
    </Stack>
  );
}
