import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/app/ui/button";
import { Dialog, DialogActions, DialogTitle } from "@/app/ui/dialog";
import { Muted } from "@/app/ui/muted";
import { ALL_SKILL_INGREDIENT_IDS, type SkillIngredientId } from "@/data/types";
import type { CharacterRecipe } from "@/meld/character-data";
import { applyMeld, missingIngredients } from "@/meld/inventory";
import { skillFor } from "@/meld/skills";
import { CrystalPill } from "./badges";
import { useMeld, useNames } from "./meld-context";
import styles from "./meld-dialog.module.css";
import { RecipeFormula } from "./recipe-parts";

export function MeldDialog({
  recipe,
  onClose,
}: {
  recipe: CharacterRecipe | null;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (recipe && dialog && !dialog.open) dialog.showModal();
  }, [recipe]);

  return (
    <Dialog ref={ref} aria-labelledby={titleId} onClose={onClose}>
      {recipe && (
        <MeldForm
          key={recipe.id}
          recipe={recipe}
          titleId={titleId}
          close={() => ref.current?.close()}
        />
      )}
    </Dialog>
  );
}

function MeldForm({
  recipe,
  titleId,
  close,
}: {
  recipe: CharacterRecipe;
  titleId: string;
  close: () => void;
}) {
  const { t } = useTranslation("ui");
  const { inventory, updateInventory } = useMeld();
  const names = useNames();
  const [crystal, setCrystal] = useState<SkillIngredientId | null>(null);
  const missing = missingIngredients(inventory, recipe);
  const { skillType } = recipe;

  return (
    <form
      method="dialog"
      onSubmit={() =>
        updateInventory((current) => applyMeld(current, recipe, crystal))
      }
    >
      <DialogTitle id={titleId}>{t(($) => $.justMelded)}</DialogTitle>
      <p>
        <RecipeFormula recipe={recipe} stepper={false} />
      </p>
      {missing.length > 0 && (
        <p className={styles.warning} role="alert">
          {t(($) => $.missingWarning, {
            names: missing.map(names.command).join(", "),
          })}
        </p>
      )}
      <fieldset className={styles.crystalChoice}>
        <legend>{t(($) => $.whichCrystal)}</legend>
        <label className={styles.radioRow}>
          <input
            type="radio"
            name={`${titleId}-crystal`}
            checked={crystal === null}
            onChange={() => setCrystal(null)}
          />
          {t(($) => $.noCrystal)}
        </label>
        {skillType &&
          ALL_SKILL_INGREDIENT_IDS.map((id) => (
            <label key={id} className={styles.radioRow}>
              <input
                type="radio"
                name={`${titleId}-crystal`}
                checked={crystal === id}
                onChange={() => setCrystal(id)}
              />
              <span>
                <CrystalPill crystal={id} /> <span aria-hidden="true">→</span>{" "}
                <strong>{names.skill(skillFor(skillType, id))}</strong>
              </span>
              <Muted>
                {t(($) => $.youHave, { count: inventory.crystals[id] ?? 0 })}
              </Muted>
            </label>
          ))}
      </fieldset>
      <DialogActions>
        <Button onClick={close}>{t(($) => $.cancel)}</Button>
        <Button type="submit">{t(($) => $.confirm)}</Button>
      </DialogActions>
    </form>
  );
}
