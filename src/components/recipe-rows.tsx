// The selectors of the table also style the rows, so the rows use the CSS of the table.

import { VisuallyHidden } from "@/components/ui/visually-hidden";
import type { CommandId } from "@/data/types";
import type { ConflictCell, RecipeRow } from "../lib/build-data";
import { format, type Names, NamesContext, useNames } from "../lib/names";
import { AbilityInventory, CommandLabel, SymbolText } from "./pill";
import styles from "./RecipesPanel.module.css";
import {
  ChanceBadge,
  CharacterChances,
  ConflictMark,
  MeldButton,
} from "./recipe-parts";
import { StaticTreeNode, TreeRoots } from "./recipe-tree";

// Astro renders this component to static HTML at build time; it sends no JavaScript for it.
// The data-* values on each <tbody> are what recipe-table-dom.ts filters and sorts. The inventory
// controls show the empty inventory; inventory-dom.ts paints the saved counts.

const CRYSTAL_COUNT = 7;

interface CharacterOptions {
  lowLimit: number;
  hiddenText: (count: number) => string;
}

function RecipeRows(props: { row: RecipeRow; character?: CharacterOptions }) {
  const names = useNames();
  const row = () => props.row;
  const withCharacter = () => props.character !== undefined;
  const mark = (cell: ConflictCell) =>
    row().conflict?.cell === cell && (
      <ConflictMark text={row().conflict?.text ?? ""} />
    );
  const abilitiesNote = () => row().conflict?.cell === "abilities";
  const chanceNote = () => row().conflict?.cell === "chance";
  const twoRows = (spans: boolean) => (spans ? 2 : undefined);
  // As with the "Todos" pill, 100 % is the normal case and shows no percentage.
  const shownChance = () => (row().chance === 100 ? undefined : row().chance);
  // Screen readers repeat the row header for each cell, so its name leaves out the controls.
  const rowLabel = () =>
    [
      `${names.commands[row().result]} (${names.categories[names.commandCategory[row().result]]})`,
      shownChance() !== undefined &&
        `${names.ui.colChance}: ${format(names.ui.chance, { value: shownChance() ?? 0 })}`,
    ]
      .filter(Boolean)
      .join(" ");
  return (
    <tbody
      class={styles.recipeRows}
      data-recipe={row().id}
      data-index={row().index}
      data-result={row().result}
      data-ingredients={row().ingredients.join(" ")}
      data-conflict={row().conflict ? "" : undefined}
      data-sort-result={row().sortResult}
      data-sort-ingredients={row().sortIngredients}
      data-sort-chance={row().sortChance}
    >
      <tr>
        <th
          scope="row"
          rowspan={twoRows(abilitiesNote() || chanceNote())}
          aria-label={withCharacter() ? rowLabel() : undefined}
        >
          <span class={styles.cellStack}>
            <CommandLabel command={row().result} inventory={withCharacter()} />
            {props.character && (
              <span class={styles.resultMeld}>
                <MeldButton recipeId={row().id} />
                {shownChance() !== undefined && (
                  <span>
                    <VisuallyHidden>{names.ui.colChance}: </VisuallyHidden>
                    <ChanceBadge
                      chance={shownChance() ?? 0}
                      lowLimit={props.character.lowLimit}
                    />
                  </span>
                )}
              </span>
            )}
            {mark("result")}
          </span>
        </th>
        <td class={styles.ingredientsCell} rowspan={twoRows(abilitiesNote())}>
          <TreeRoots>
            {row().nodes.map((node, index) => (
              <StaticTreeNode
                // The same command can be both ingredients.
                key={index}
                command={node.command}
                result={row().result}
                repeats={node.repeats}
                count={node.count}
                countLow={node.countLow}
                hidden={node.hidden}
                inventory={withCharacter()}
                hiddenText={props.character?.hiddenText(node.hidden) ?? ""}
              />
            ))}
          </TreeRoots>
          {mark("ingredients")}
        </td>
        {!withCharacter() && (
          <td rowspan={twoRows(abilitiesNote())}>
            <CharacterChances percentage={row().percentage} />
          </td>
        )}
        {row().abilities?.map((ability) => (
          <td
            key={ability.id}
            rowspan={twoRows(chanceNote())}
            class={styles.abilityCell}
            data-ability={ability.id}
            data-unconfirmed={abilitiesNote() ? "" : undefined}
          >
            {withCharacter() ? (
              // Each skill is also an ability command with the same id.
              <AbilityInventory command={ability.id as unknown as CommandId} />
            ) : (
              ability.label
            )}
          </td>
        )) ?? (
          <td
            colspan={CRYSTAL_COUNT}
            rowspan={twoRows(chanceNote())}
            class={styles.abilityCell}
          >
            <SymbolText symbol="—" label={names.ui.noAbilities} />
          </td>
        )}
      </tr>
      {abilitiesNote() && (
        <tr>
          <td colspan={CRYSTAL_COUNT} class={styles.noteCell}>
            {mark("abilities")}
          </td>
        </tr>
      )}
      {chanceNote() && (
        <tr>
          <td colspan={withCharacter() ? 1 : 2} class={styles.noteCell}>
            {mark("chance")}
          </td>
        </tr>
      )}
    </tbody>
  );
}

/** All the recipe bodies of the table, in the default order (by result). */
export default function RecipeBodies(props: {
  names: Names;
  rows: RecipeRow[];
  character?: CharacterOptions;
}) {
  return (
    <NamesContext.Provider value={props.names}>
      {props.rows.map((row) => (
        <RecipeRows key={row.id} row={row} character={props.character} />
      ))}
    </NamesContext.Provider>
  );
}
