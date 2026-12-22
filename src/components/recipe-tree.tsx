import type { ComponentChildren } from "preact";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import shapes from "@/components/ui/shapes.module.css";
import type { CommandId } from "@/data/types";
import { cx } from "../lib/cx";
import {
  type CharacterTree,
  format,
  type TreeRecipe,
  type TreeState,
  useNames,
  useTree,
} from "../lib/names";
import { getInventory } from "./inventory";
import { paintWithin } from "./inventory-dom";
import { CommandLabel, SymbolText } from "./pill";
import {
  ChanceBadge,
  CharacterChances,
  ConflictMark,
  CrystalSkills,
  MeldButton,
} from "./recipe-parts";
import styles from "./recipe-tree.module.css";
import { VisuallyHidden } from "./ui/visually-hidden";

/** The "Se repite" tag: the command is already higher in the same branch. */
export function RepeatsTag() {
  const names = useNames();
  return (
    <span class={styles.tag} title={names.ui.repeatsTitle}>
      <SymbolText
        symbol={`↻ ${names.ui.repeats}`}
        label={names.ui.repeatsTitle}
      />
    </span>
  );
}

function TreeNodeRow(props: {
  command: CommandId;
  expandable: boolean;
  repeats: boolean;
  open: boolean;
  inventory: boolean;
  onToggle: () => void;
}) {
  const names = useNames();
  const name = () => names.commands[props.command];
  return (
    <div class={styles.nodeRow}>
      <span class={styles.nodeHead}>
        {props.expandable ? (
          <button
            type="button"
            class={styles.toggle}
            aria-expanded={props.open ? "true" : "false"}
            aria-label={format(
              props.open ? names.ui.collapse : names.ui.expand,
              { name: name() },
            )}
            onClick={() => props.onToggle()}
          >
            {props.open ? "▾" : "▸"}
          </button>
        ) : (
          <span class={styles.toggleSpacer} aria-hidden="true" />
        )}
        <CommandLabel command={props.command} inventory={props.inventory} />
      </span>
      {props.repeats && <RepeatsTag />}
    </div>
  );
}

// The inventory comes first, then the fewest melds, then the highest chance (src/meld/skills.ts).
function rankedRecipes(
  recipes: readonly TreeRecipe[],
  character: CharacterTree,
  low: boolean,
) {
  const inventory = getInventory(character.character);
  const minMelds = low ? character.minMelds.low : character.minMelds.normal;
  const chance = (recipe: TreeRecipe) =>
    recipe.percentage[character.character] ?? 0;
  const rank = (recipe: TreeRecipe) => {
    const used = new Map<CommandId, number>();
    let owned = 0;
    let melds = 1;
    for (const ingredient of recipe.ingredients) {
      const usedCount = used.get(ingredient) ?? 0;
      used.set(ingredient, usedCount + 1);
      if ((inventory.commands[ingredient] ?? 0) > usedCount) owned++;
      else melds += minMelds[ingredient] ?? Number.POSITIVE_INFINITY;
    }
    return { owned, melds };
  };
  return recipes
    .filter((recipe) => low || chance(recipe) >= character.lowLimit)
    .map((recipe) => ({ recipe, rank: rank(recipe) }))
    .sort(
      (a, b) =>
        b.rank.owned - a.rank.owned ||
        a.rank.melds - b.rank.melds ||
        chance(b.recipe) - chance(a.recipe),
    )
    .map(({ recipe }) => recipe);
}

/** The recipes of a command that the tree shows: for the character, sorted by the inventory when it renders. */
function shownRecipes(tree: TreeState, command: CommandId) {
  const all = tree.recipes[command] ?? [];
  return tree.character ? rankedRecipes(all, tree.character, tree.low) : all;
}

/** The recipes of a command, under its open tree node. */
export function RecipeList(props: {
  command: CommandId;
  ancestors: readonly CommandId[];
}) {
  const names = useNames();
  const tree = useTree();
  const character = tree.character;
  return (
    <ul
      class={styles.recipeList}
      aria-label={format(names.ui.recipesOf, {
        name: names.commands[props.command],
      })}
    >
      {shownRecipes(tree, props.command).map((recipe) => (
        <li key={recipe.id} class={cx(styles.recipeNode, shapes.chamferBox)}>
          <div class={styles.recipeMeta}>
            <VisuallyHidden>
              {names.commands[recipe.ingredients[0]]} +{" "}
              {names.commands[recipe.ingredients[1]]}:
            </VisuallyHidden>
            {character ? (
              <ChanceBadge
                chance={recipe.percentage[character.character] ?? 0}
                lowLimit={character.lowLimit}
              />
            ) : (
              <CharacterChances percentage={recipe.percentage} />
            )}
            {recipe.conflict && <ConflictMark text={recipe.conflict} />}
            {character && <MeldButton recipeId={recipe.id} />}
          </div>
          {character && (
            <CrystalSkills
              skillType={recipe.skillType}
              skills={recipe.skills}
              crystalIds={character.crystalIds}
            />
          )}
          <ul class={styles.ingredients}>
            {/* Not keyed: the same command can be both ingredients. */}
            {recipe.ingredients.map((ingredient, index) => (
              <TreeNode
                key={index}
                command={ingredient}
                ancestors={[...props.ancestors, props.command]}
              />
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

/** A node below the first level of a tree. It exists only in the browser. */
function TreeNode(props: {
  command: CommandId;
  ancestors: readonly CommandId[];
}) {
  const names = useNames();
  const tree = useTree();
  const [open, setOpen] = useState(false);
  const node = useRef<HTMLLIElement>(null);
  const repeats = () => props.ancestors.includes(props.command);
  const count = () => shownRecipes(tree, props.command).length;
  const expandable = () => !repeats() && count() > 0;
  const hidden = () =>
    tree.character && !tree.low
      ? (tree.character.hiddenCount[props.command] ?? 0)
      : 0;
  const toggle = () => setOpen((value) => !value);
  // The new nodes get the inventory counts before the browser paints them.
  useLayoutEffect(() => {
    if (open && node.current) paintWithin(node.current);
  }, [open]);
  return (
    <li
      ref={node}
      class={styles.node}
      data-controls={tree.character ? "" : undefined}
    >
      <TreeNodeRow
        command={props.command}
        expandable={expandable()}
        repeats={repeats()}
        open={open}
        inventory={tree.character !== undefined}
        onToggle={toggle}
      />
      {!repeats() && hidden() > 0 && (open || count() === 0) && (
        <p class={styles.hiddenNote}>
          {format(names.ui.hiddenLow, {
            limit: tree.character?.lowLimit ?? 0,
            count: hidden(),
          })}
        </p>
      )}
      {expandable() && open && (
        <RecipeList command={props.command} ancestors={props.ancestors} />
      )}
    </li>
  );
}

/** The list of the trees of the ingredients of a recipe. */
export function TreeRoots(props: { children: ComponentChildren }) {
  return <ul class={styles.tree}>{props.children}</ul>;
}

/**
 * A node of the first level, in the static HTML. The button has no handler: tree-loader.ts finds it
 * by data-tree-toggle, loads the tree code on the first click, and shows or hides the button and
 * the note when the low option changes. The counts are for each value of the low option.
 */
export function StaticTreeNode(props: {
  command: CommandId;
  result: CommandId;
  repeats: boolean;
  // The recipes of the command without and with the recipes below the low limit.
  count: number;
  countLow: number;
  // The recipes below the low limit (0 without a character).
  hidden: number;
  inventory: boolean;
  hiddenText: string;
}) {
  const names = useNames();
  const name = () => names.commands[props.command];
  const canExpand = () => !props.repeats && props.countLow > 0;
  return (
    <li
      class={styles.node}
      data-controls={props.inventory ? "" : undefined}
      data-count={props.count}
      data-count-low={props.countLow}
      data-hidden={props.hidden}
      data-repeats={props.repeats ? "" : undefined}
    >
      <div class={styles.nodeRow}>
        <span class={styles.nodeHead}>
          {canExpand() ? (
            <button
              type="button"
              class={styles.toggle}
              aria-expanded="false"
              aria-label={format(names.ui.expand, { name: name() })}
              data-tree-toggle={props.command}
              data-ancestors={props.result}
              data-name={name()}
              // Without the low recipes it has none: it keeps its width, as the spacer.
              style={props.count === 0 ? { visibility: "hidden" } : undefined}
            >
              ▸
            </button>
          ) : (
            <span class={styles.toggleSpacer} aria-hidden="true" />
          )}
          <CommandLabel command={props.command} inventory={props.inventory} />
        </span>
        {props.repeats && <RepeatsTag />}
      </div>
      {!props.repeats && props.hidden > 0 && (
        <p class={styles.hiddenNote} hidden={props.count > 0}>
          {props.hiddenText}
        </p>
      )}
    </li>
  );
}
