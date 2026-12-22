import { Disclosure } from "@/components/ui/disclosure";
import { ALL_COMMAND_CATEGORIES } from "@/data/types";
import type { Dictionary } from "@/i18n";
import { type Names, NamesContext } from "../lib/names";
import styles from "./legend.module.css";
import { Pill, PillName, StepperPicture } from "./pill";
import { RepeatsTag } from "./recipe-tree";

/** The legend. Without a character there is no inventory, so it does not explain the inventory controls. */
export function Legend(props: {
  names: Names;
  ui: Dictionary["ui"];
  inventory: boolean;
}) {
  const { names, ui } = props;
  return (
    <NamesContext.Provider value={names}>
      <Disclosure class={styles.legend} summary={ui.legendTitle}>
        <ul class={styles.legendList}>
          {props.inventory && (
            <li>
              {/* A picture of the inventory controls; the text after it explains them. */}
              <StepperPicture class={styles.legendStepper} />
              {ui.legendCount}
            </li>
          )}
          <li>
            <RepeatsTag />
            {ui.legendRepeats}
          </li>
        </ul>
        <h3 class={styles.legendHeading}>{ui.legendCategories}</h3>
        <ul class={styles.legendCategories}>
          {ALL_COMMAND_CATEGORIES.map((category) => (
            <li key={category}>
              <Pill category={category}>
                <PillName>{names.categories[category]}</PillName>
              </Pill>
            </li>
          ))}
        </ul>
      </Disclosure>
    </NamesContext.Provider>
  );
}
