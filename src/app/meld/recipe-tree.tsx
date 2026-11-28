import { type PropsWithChildren, useState } from "react";
import { useTranslation } from "react-i18next";
import { cx } from "@/app/ui/class-names";
import shapes from "@/app/ui/shapes.module.css";
import { VisuallyHidden } from "@/app/ui/visually-hidden";
import type { CommandId } from "@/data/types";
import {
  type CharacterRecipe,
  LOW_PERCENTAGE_LIMIT,
} from "@/meld/character-data";
import { bestChance, RECIPES_BY_RESULT, type Recipe } from "@/meld/recipes";
import { compareRanked, rankRecipe } from "@/meld/skills";
import { CharacterChances } from "./character-chances";
import { CommandLabel } from "./command-label";
import { useMeld, useNames } from "./meld-context";
import { SymbolText } from "./pill";
import {
  ChanceBadge,
  ConflictMark,
  CrystalSkills,
  JustMeldedButton,
} from "./recipe-parts";
import styles from "./recipe-tree.module.css";

function useSortedRecipes(command: CommandId) {
  const { data, inventory } = useMeld();
  return (data.recipesByResult.get(command) ?? [])
    .map((recipe) => ({ recipe, rank: rankRecipe(recipe, data, inventory) }))
    .sort(compareRanked)
    .map(({ recipe }) => recipe);
}

/** The "Se repite" tag: the command is already higher in the same branch. */
export function RepeatsTag() {
  const { t } = useTranslation("ui");
  return (
    <span className={styles.tag} title={t(($) => $.repeatsTitle)}>
      <SymbolText
        symbol={`↻ ${t(($) => $.repeats)}`}
        label={t(($) => $.repeatsTitle)}
      />
    </span>
  );
}

/** The head of a tree node: the expand button (or a spacer of the same width), the command, and "Se repite". */
function TreeNodeRow({
  command,
  expandable,
  open,
  onToggle,
  repeats,
  inventory = true,
}: {
  command: CommandId;
  expandable: boolean;
  open: boolean;
  onToggle: () => void;
  repeats: boolean;
  inventory?: boolean;
}) {
  const { t } = useTranslation("ui");
  const names = useNames();
  const name = names.command(command);
  return (
    <div className={styles.nodeRow}>
      <span className={styles.nodeHead}>
        {expandable ? (
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-label={
              open
                ? t(($) => $.collapse, { name })
                : t(($) => $.expand, { name })
            }
            onClick={onToggle}
          >
            <span aria-hidden="true">{open ? "▾" : "▸"}</span>
          </button>
        ) : (
          <span className={styles.toggleSpacer} aria-hidden="true" />
        )}
        <CommandLabel command={command} inventory={inventory} />
      </span>
      {repeats && <RepeatsTag />}
    </div>
  );
}

/** The list of recipes under an open tree node. */
function RecipeList({ name, children }: PropsWithChildren<{ name: string }>) {
  const { t } = useTranslation("ui");
  return (
    <ul
      className={styles.recipeList}
      aria-label={t(($) => $.recipesOf, { name })}
    >
      {children}
    </ul>
  );
}

/** A command of the selected character, with its recipes sorted by the inventory. */
export function CommandNode({
  command,
  ancestors,
}: {
  command: CommandId;
  ancestors: readonly CommandId[];
}) {
  const { t } = useTranslation("ui");
  const { data } = useMeld();
  const names = useNames();
  const [open, setOpen] = useState(false);
  const recipes = useSortedRecipes(command);
  const hidden = data.hiddenCountByResult.get(command) ?? 0;
  const repeats = ancestors.includes(command);
  const expandable = !repeats && recipes.length > 0;
  const name = names.command(command);

  return (
    <li className={styles.node} data-controls>
      <TreeNodeRow
        command={command}
        expandable={expandable}
        open={open}
        onToggle={() => setOpen(!open)}
        repeats={repeats}
      />
      {!repeats && hidden > 0 && (open || recipes.length === 0) && (
        <p className={styles.hiddenNote}>
          {t(($) => $.hiddenLow, {
            limit: LOW_PERCENTAGE_LIMIT,
            count: hidden,
          })}
        </p>
      )}
      {expandable && open && (
        <RecipeList name={name}>
          {recipes.map((recipe) => (
            <RecipeNode
              key={recipe.id}
              recipe={recipe}
              ancestors={[...ancestors, command]}
            />
          ))}
        </RecipeList>
      )}
    </li>
  );
}

function RecipeNode({
  recipe,
  ancestors,
}: {
  recipe: CharacterRecipe;
  ancestors: readonly CommandId[];
}) {
  const names = useNames();
  const [first, second] = recipe.ingredients;
  return (
    <li className={cx(styles.recipeNode, shapes.chamferBox)}>
      <div className={styles.recipeMeta}>
        <VisuallyHidden>
          {names.command(first)} + {names.command(second)}:
        </VisuallyHidden>
        <ChanceBadge chance={recipe.chance} />
        <ConflictMark recipe={recipe} />
        <JustMeldedButton recipe={recipe} />
      </div>
      <CrystalSkills skillType={recipe.skillType} />
      <ul className={styles.ingredients}>
        {recipe.ingredients.map((ingredient, index) => (
          <CommandNode
            // The same command can be both ingredients.
            key={`${index}-${ingredient}`}
            command={ingredient}
            ancestors={ancestors}
          />
        ))}
      </ul>
    </li>
  );
}

/** The recipe tree without a selected character: every character's recipes, with character pills. */
function AnyCharacterNode({
  command,
  ancestors,
}: {
  command: CommandId;
  ancestors: readonly CommandId[];
}) {
  const names = useNames();
  const [open, setOpen] = useState(false);
  const recipes = [...(RECIPES_BY_RESULT.get(command) ?? [])].sort(
    (a, b) => bestChance(b) - bestChance(a),
  );
  const repeats = ancestors.includes(command);
  const expandable = !repeats && recipes.length > 0;
  const name = names.command(command);

  return (
    <li className={styles.node}>
      <TreeNodeRow
        command={command}
        expandable={expandable}
        open={open}
        onToggle={() => setOpen(!open)}
        repeats={repeats}
        inventory={false}
      />
      {expandable && open && (
        <RecipeList name={name}>
          {recipes.map((recipe) => (
            <li
              key={recipe.id}
              className={cx(styles.recipeNode, shapes.chamferBox)}
            >
              <div className={styles.recipeMeta}>
                <VisuallyHidden>
                  {names.command(recipe.ingredients[0])} +{" "}
                  {names.command(recipe.ingredients[1])}:
                </VisuallyHidden>
                <CharacterChances
                  percentage={recipe.percentage}
                  character={undefined}
                />
                <ConflictMark recipe={recipe} />
              </div>
              <ul className={styles.ingredients}>
                {recipe.ingredients.map((ingredient, index) => (
                  <AnyCharacterNode
                    // The same command can be both ingredients.
                    key={`${index}-${ingredient}`}
                    command={ingredient}
                    ancestors={[...ancestors, command]}
                  />
                ))}
              </ul>
            </li>
          ))}
        </RecipeList>
      )}
    </li>
  );
}

/** The recipe trees of both ingredients of a recipe (a table cell). */
export function IngredientTrees({
  recipe,
  withCharacter,
}: {
  recipe: Recipe;
  withCharacter: boolean;
}) {
  return (
    <ul className={styles.tree}>
      {recipe.ingredients.map((ingredient, index) =>
        withCharacter ? (
          <CommandNode
            key={`${index}-${ingredient}`}
            command={ingredient}
            ancestors={[recipe.result]}
          />
        ) : (
          <AnyCharacterNode
            key={`${index}-${ingredient}`}
            command={ingredient}
            ancestors={[recipe.result]}
          />
        ),
      )}
    </ul>
  );
}
