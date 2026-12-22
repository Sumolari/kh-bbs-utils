import { render } from "preact";
import { useState } from "preact/hooks";
import { Button } from "@/components/ui/button";
import {
  DialogActions,
  DialogTitle,
  dialogClass,
} from "@/components/ui/dialog";
import { Muted } from "@/components/ui/muted";
import type { SkillIngredientId } from "@/data/types";
import {
  format,
  NamesContext,
  type TreeData,
  type TreeRecipe,
  useNames,
} from "../lib/names";
import {
  type CharacterInventory,
  countOf,
  getInventory,
  missingIngredients,
  updateInventory,
  withCount,
} from "./inventory";
import { paintWithin } from "./inventory-dom";
import styles from "./meld-dialog.module.css";
import { CrystalPill } from "./pill";
import { RecipeFormula } from "./recipe-parts";

// A Preact port of src/app/meld/meld-dialog.tsx. It loads on the first click on a Meld button.

function applyMeld(
  inventory: CharacterInventory,
  recipe: TreeRecipe,
  crystal: SkillIngredientId | null,
  maxCounts: Partial<Record<string, number>>,
) {
  const change = (current: CharacterInventory, key: string, delta: number) => {
    const max = maxCounts[key.split(":")[1]] ?? Number.POSITIVE_INFINITY;
    return withCount(
      current,
      key,
      Math.max(0, Math.min(max, countOf(current, key) + delta)),
    );
  };
  let next = inventory;
  for (const ingredient of recipe.ingredients) {
    next = change(next, `command:${ingredient}`, -1);
  }
  next = change(next, `command:${recipe.result}`, 1);
  if (crystal) next = change(next, `crystal:${crystal}`, -1);
  return next;
}

function MeldForm(props: {
  recipe: TreeRecipe;
  tree: TreeData;
  close: () => void;
}) {
  const names = useNames();
  const character = props.tree.character?.character ?? "";
  const inventory = getInventory(character);
  const [crystal, setCrystal] = useState<SkillIngredientId | null>(null);
  const missing = missingIngredients(inventory, props.recipe.ingredients);
  const crystals = props.tree.character?.crystalIds ?? [];
  const radioName = `meld-crystal-${props.recipe.id}`;
  return (
    <form
      method="dialog"
      onSubmit={() =>
        updateInventory(character, (current) =>
          applyMeld(current, props.recipe, crystal, names.maxCounts),
        )
      }
    >
      <DialogTitle id="meld-title">{names.ui.meld}</DialogTitle>
      <p>
        <RecipeFormula
          ingredients={props.recipe.ingredients}
          result={props.recipe.result}
        />
      </p>
      {missing.length > 0 && (
        <p class={styles.warning} role="alert">
          {format(names.ui.missingWarning, {
            names: missing
              .map((id) => names.commands[id as keyof typeof names.commands])
              .join(", "),
          })}
        </p>
      )}
      <fieldset class={styles.crystalChoice}>
        <legend>{names.ui.whichCrystal}</legend>
        <label class={styles.radioRow}>
          <input
            type="radio"
            name={radioName}
            checked={crystal === null}
            onChange={() => setCrystal(null)}
          />
          {names.ui.noCrystal}
        </label>
        {props.recipe.skills &&
          crystals.map((id, index) => (
            <label key={id} class={styles.radioRow}>
              <input
                type="radio"
                name={radioName}
                checked={crystal === id}
                onChange={() => setCrystal(id)}
              />
              <span>
                <CrystalPill crystal={id} /> <span aria-hidden="true">→</span>{" "}
                <strong>
                  {names.skills[props.recipe.skills?.[index] ?? ("" as never)]}
                </strong>
              </span>
              <Muted>
                {format(names.ui.youHave, {
                  count: inventory.crystals[id] ?? 0,
                })}
              </Muted>
            </label>
          ))}
      </fieldset>
      <DialogActions>
        <Button onClick={props.close}>{names.ui.cancel}</Button>
        <Button type="submit">{names.ui.confirm}</Button>
      </DialogActions>
    </form>
  );
}

let element: HTMLDialogElement | undefined;

/** Opens the meld dialog for a recipe of the character of the page. */
export function openMeldDialog(tree: TreeData, recipeId: string) {
  const recipe = Object.values(tree.recipes)
    .flat()
    .find((candidate) => candidate?.id === recipeId);
  if (!recipe) return;
  // A ClientRouter navigation removes the dialog with the old <body>.
  if (!element?.isConnected) {
    element = document.createElement("dialog");
    element.className = dialogClass;
    element.setAttribute("aria-labelledby", "meld-title");
    // A new form for each recipe, as the React key in the Next app.
    const closing = element;
    element.addEventListener("close", () => render(null, closing));
    document.body.append(element);
  }
  const target = element;
  render(null, target);
  render(
    <NamesContext.Provider value={tree.names}>
      <MeldForm recipe={recipe} tree={tree} close={() => target.close()} />
    </NamesContext.Provider>,
    target,
  );
  // The owned outline of the formula.
  paintWithin(target);
  target.showModal();
}
