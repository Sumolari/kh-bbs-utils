import { useTranslation } from "react-i18next";
import { VisuallyHidden } from "@/app/ui/visually-hidden";
import {
  ALL_SKILL_INGREDIENT_IDS,
  type CharacterId,
  type MeldConflictDetail,
  type SkillId,
} from "@/data/types";
import { abilityCommand } from "@/meld/abilities";
import { conflictFor, type Recipe } from "@/meld/recipes";
import { skillFor } from "@/meld/skills";
import { categoryOf } from "./badges";
import { CharacterChances, NotAvailable } from "./character-chances";
import { AbilityInventory, CommandLabel } from "./command-label";
import { useNames } from "./meld-context";
import { ConflictMark, JustMeldedButton } from "./recipe-parts";
import styles from "./recipe-table.module.css";
import { IngredientTrees } from "./recipe-tree";

// Where the ⚠ mark goes for each kind of unconfirmed data.
type ConflictCell = "result" | "ingredients" | "chance" | "abilities";
const CONFLICT_CELL: Record<MeldConflictDetail["kind"], ConflictCell> = {
  type: "abilities",
  percentage: "chance",
  characters: "chance",
  ingredients: "ingredients",
  singleSource: "result",
};

function conflictCell(recipe: Recipe): ConflictCell | undefined {
  const conflict = conflictFor(recipe);
  return conflict && CONFLICT_CELL[conflict.detail.kind];
}

/** One recipe: its own table body, because a note can add a second row. */
export function RecipeRows({
  recipe,
  character,
  abilities,
}: {
  recipe: Recipe;
  character: CharacterId | undefined;
  abilities: ReadonlySet<SkillId>;
}) {
  const { t } = useTranslation("ui");
  const names = useNames();
  const doubtful = conflictCell(recipe);
  const mark = (cell: ConflictCell) =>
    doubtful === cell && <ConflictMark recipe={recipe} />;
  const { skillType } = recipe;
  const chance = character && recipe.percentage[character];
  // As with the "Todos" pill, 100 % is the normal case and shows no percentage.
  const shownChance = chance === 100 ? undefined : chance;
  // Screen readers repeat the row header for each cell, so its name leaves out the controls.
  const rowLabel = [
    `${names.command(recipe.result)} (${names.category(categoryOf(recipe.result))})`,
    shownChance !== undefined &&
      `${t(($) => $.colChance)}: ${t(($) => $.chance, { value: shownChance })}`,
  ]
    .filter(Boolean)
    .join(" ");
  // A note for abilities or success gets its own row (under the 7 ability cells, or under
  // the ingredients and success cells, or only the ingredients with a character), so it
  // does not make a column wider.
  const abilitiesNote = doubtful === "abilities";
  const chanceNote = doubtful === "chance";
  const twoRows = (spans: boolean) => (spans ? 2 : undefined);
  return (
    // One body for each recipe: the recipe can use two rows.
    <tbody className={styles.recipeRows}>
      <tr>
        <th
          scope="row"
          rowSpan={twoRows(abilitiesNote || chanceNote)}
          aria-label={character && rowLabel}
        >
          <span className={styles.cellStack}>
            <CommandLabel command={recipe.result} />
            {character && (
              <span className={styles.resultMeld}>
                <JustMeldedButton recipe={recipe} />
                {shownChance !== undefined && (
                  <span>
                    <VisuallyHidden>{t(($) => $.colChance)}: </VisuallyHidden>
                    <CharacterChances
                      percentage={recipe.percentage}
                      character={character}
                    />
                  </span>
                )}
              </span>
            )}
            {mark("result")}
          </span>
        </th>
        <td className={styles.ingredientsCell} rowSpan={twoRows(abilitiesNote)}>
          <IngredientTrees
            recipe={recipe}
            withCharacter={character !== undefined}
          />
          {mark("ingredients")}
        </td>
        {!character && (
          <td rowSpan={twoRows(abilitiesNote)}>
            <CharacterChances
              percentage={recipe.percentage}
              character={undefined}
            />
          </td>
        )}
        {skillType ? (
          ALL_SKILL_INGREDIENT_IDS.map((crystal) => {
            const ability = skillFor(skillType, crystal);
            const match = abilities.size > 0 && abilities.has(ability);
            return (
              <td
                key={crystal}
                rowSpan={twoRows(chanceNote)}
                className={styles.abilityCell}
                data-match={match || undefined}
                data-dim={(abilities.size > 0 && !match) || undefined}
                data-unconfirmed={doubtful === "abilities" || undefined}
              >
                {character ? (
                  <AbilityInventory command={abilityCommand(ability)} />
                ) : (
                  names.skill(ability)
                )}
                {match && (
                  <VisuallyHidden> ({t(($) => $.abilityMatch)})</VisuallyHidden>
                )}
              </td>
            );
          })
        ) : (
          <td
            colSpan={ALL_SKILL_INGREDIENT_IDS.length}
            rowSpan={twoRows(chanceNote)}
            className={styles.abilityCell}
          >
            <NotAvailable label={t(($) => $.noAbilities)} />
          </td>
        )}
      </tr>
      {abilitiesNote && (
        <tr>
          <td
            colSpan={ALL_SKILL_INGREDIENT_IDS.length}
            className={styles.noteCell}
          >
            {mark("abilities")}
          </td>
        </tr>
      )}
      {chanceNote && (
        <tr>
          <td colSpan={character ? 1 : 2} className={styles.noteCell}>
            {mark("chance")}
          </td>
        </tr>
      )}
    </tbody>
  );
}
