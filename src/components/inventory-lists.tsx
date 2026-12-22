import { CategoryIcon } from "@/components/badges";
import { Muted } from "@/components/ui/muted";
import { UNTRACKED_CATEGORIES } from "@/data/ability-levels";
import {
  ALL_COMMAND_CATEGORIES,
  ALL_SKILL_INGREDIENT_IDS,
  type CommandCategory,
  type CommandId,
} from "@/data/types";
import type { Dictionary } from "@/i18n";
import { type Names, NamesContext } from "../lib/names";
import styles from "./inventory-lists.module.css";
import { CommandLabel, CrystalPill } from "./pill";

// The lists of the "Inventario" panel. They have no client directive: only the build renders them.

/** The commands of the character that the inventory tracks, by name. */
export function inventoryCommands(
  names: Names,
  commands: readonly CommandId[],
) {
  return commands
    .filter((id) => !UNTRACKED_CATEGORIES.has(names.commandCategory[id]))
    .map((id) => ({
      id,
      label: names.commands[id],
      category: names.commandCategory[id],
    }))
    .sort((a, b) => a.label.localeCompare(b.label, names.lang));
}

/** The command types that have commands in the inventory list, in the order of the game. */
export function inventoryCategories(
  names: Names,
  commands: readonly CommandId[],
): CommandCategory[] {
  const tracked = inventoryCommands(names, commands);
  return ALL_COMMAND_CATEGORIES.filter((category) =>
    tracked.some((command) => command.category === category),
  );
}

/** The crystals of the inventory tab, with their controls. */
export function CrystalList(props: { names: Names }) {
  return (
    <NamesContext.Provider value={props.names}>
      <ul class={styles.inventoryList}>
        {ALL_SKILL_INGREDIENT_IDS.map((crystal) => (
          <li key={crystal} class={styles.inventoryRow}>
            <CrystalPill crystal={crystal} stepper />
          </li>
        ))}
      </ul>
    </NamesContext.Provider>
  );
}

/**
 * All the commands of the inventory tab, in groups by type. inventory-panel.ts filters them: the
 * rows have the lowercase name for the search.
 */
export function CommandGroups(props: {
  names: Names;
  ui: Dictionary["ui"];
  commands: readonly CommandId[];
}) {
  const { names, ui } = props;
  const commands = inventoryCommands(names, props.commands);
  return (
    <NamesContext.Provider value={names}>
      {inventoryCategories(names, props.commands).map((category) => {
        const group = commands.filter(
          (command) => command.category === category,
        );
        return (
          <section
            key={category}
            class={styles.categoryGroup}
            data-category={category}
            aria-labelledby={`inventory-${category}`}
          >
            <h4 id={`inventory-${category}`} class={styles.categoryHeading}>
              <CategoryIcon category={category} />
              {names.categories[category]}
              <Muted data-group-count>({group.length})</Muted>
            </h4>
            <ul class={styles.inventoryList}>
              {group.map(({ id, label }) => (
                <li
                  key={id}
                  class={styles.inventoryRow}
                  data-command={id}
                  data-category={category}
                  data-label={label}
                  data-search={label.toLowerCase()}
                  data-max={names.maxCounts[id]}
                >
                  <CommandLabel command={id} inventory />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <Muted as="p" data-no-results hidden>
        {ui.noResults}
      </Muted>
    </NamesContext.Provider>
  );
}
