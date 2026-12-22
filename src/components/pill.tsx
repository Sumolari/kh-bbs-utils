import type { ComponentChildren } from "preact";
import shapes from "@/components/ui/shapes.module.css";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import type {
  CommandCategory,
  CommandId,
  SkillIngredientId,
} from "@/data/types";
import { cx } from "../lib/cx";
import { format, maxCount, useNames } from "../lib/names";
import { CategoryIcon, CrystalGem } from "./badges";
import styles from "./pill.module.css";
import type { ElementProps } from "./ui/props";

// The command bars and their inventory controls. The inventory controls always render the empty
// inventory. inventory-dom.ts
// finds them by data-inv (the inventory key) and data-p (the part), paints the counts and gets the
// clicks, for the static rows and for the trees.

export function SymbolText(props: {
  symbol: ComponentChildren;
  label: ComponentChildren;
}) {
  return (
    <>
      <span aria-hidden="true">{props.symbol}</span>
      <VisuallyHidden>{props.label}</VisuallyHidden>
    </>
  );
}

export function Pill(props: {
  category?: CommandCategory;
  tint?: "other";
  size?: "small";
  class?: string;
  crystal?: SkillIngredientId;
  // The inventory key, when the pill shows the owned outline.
  inv?: string;
  trailing?: ComponentChildren;
  children: ComponentChildren;
}) {
  return (
    <span
      class={cx(
        styles.commandLabel,
        shapes.cutBefore,
        shapes.cutLine,
        props.class,
      )}
      data-category={props.category}
      data-tint={props.tint}
      data-size={props.size}
      data-crystal={props.crystal}
      data-inv={props.inv}
      data-p={props.inv ? "pill" : undefined}
    >
      {props.category && <CategoryIcon category={props.category} />}
      {props.children}
      {props.trailing}
    </span>
  );
}

export function PillName(props: { children: ComponentChildren }) {
  return <span class={styles.commandName}>{props.children}</span>;
}

export function PillEnd(props: { children: ComponentChildren }) {
  return <span class={styles.stepper}>{props.children}</span>;
}

/** A small button at the round end of a bar, such as "×" to remove a filter. */
export function PillButton(props: Omit<ElementProps<"button">, "type">) {
  return (
    <PillEnd>
      <button type="button" {...props} class={styles.stepperButton} />
    </PillEnd>
  );
}

/** A picture of the inventory controls with the count 3, for the legend. */
export function StepperPicture(props: { class?: string }) {
  return (
    <span class={props.class} aria-hidden="true">
      <span class={styles.stepperButton}>−</span>
      <span class={styles.countOwned}>3</span>
      <span class={styles.stepperButton}>+</span>
    </span>
  );
}

export function ToggleMark(props: { on: boolean }) {
  return (
    <span
      class={styles.toggleMark}
      data-on={props.on ? "" : undefined}
      aria-hidden="true"
      data-p="mark"
    >
      {props.on ? "✓" : ""}
    </span>
  );
}

export const commandKey = (command: CommandId) => `command:${command}`;
export const crystalKey = (crystal: SkillIngredientId) => `crystal:${crystal}`;

/** The − count + control. `max`: abilities have a maximum level, shown as circles. */
function CountStepper(props: { inv: string; name: string; max?: number }) {
  const names = useNames();
  const label = () =>
    props.max === undefined
      ? format(names.ui.countLabel, { name: props.name, count: 0 })
      : format(names.ui.levelLabel, {
          name: props.name,
          count: 0,
          max: props.max,
        });
  return (
    // biome-ignore lint/a11y/useSemanticElements: the controls are inline at the round end of a bar; a fieldset is a block.
    <span
      class={styles.stepper}
      role="group"
      aria-label={label()}
      data-wide={props.max === undefined ? undefined : ""}
      data-inv={props.inv}
      data-p="group"
      data-name={props.name}
      data-max={props.max}
    >
      <button
        type="button"
        class={styles.stepperButton}
        aria-label={format(names.ui.removeOne, { name: props.name })}
        disabled
        data-p="minus"
      >
        −
      </button>
      <output class={styles.count} aria-live="polite" data-p="output">
        <VisuallyHidden data-p="label">{label()}</VisuallyHidden>
        {props.max === undefined ? (
          <span aria-hidden="true" data-p="number">
            0
          </span>
        ) : (
          <span
            class={styles.levels}
            data-compact=""
            style={{ "--levels": String(props.max), "--level": "0" }}
            aria-hidden="true"
            data-p="dots"
          />
        )}
      </output>
      <button
        type="button"
        class={styles.stepperButton}
        aria-label={format(names.ui.addOne, { name: props.name })}
        data-p="plus"
      >
        +
      </button>
    </span>
  );
}

/** An on/off switch for an ability that does not stack (maximum level 1). */
function AbilitySwitch(props: { command: CommandId }) {
  const names = useNames();
  return (
    <PillEnd>
      <button
        type="button"
        role="switch"
        aria-checked="false"
        aria-label={format(names.ui.abilityOwned, {
          name: names.commands[props.command],
        })}
        class={styles.toggleButton}
        data-inv={commandKey(props.command)}
        data-p="switch"
      >
        <ToggleMark on={false} />
      </button>
    </PillEnd>
  );
}

function InventoryStepper(props: { command: CommandId }) {
  const names = useNames();
  const max = () => maxCount(names, props.command);
  return max() === 1 ? (
    <AbilitySwitch command={props.command} />
  ) : (
    <CountStepper
      inv={commandKey(props.command)}
      name={names.commands[props.command]}
      max={Number.isFinite(max()) ? max() : undefined}
    />
  );
}

/**
 * A command bar. `inventory`: the page has a character, so the bar shows the owned outline and,
 * with `stepper`, the inventory controls.
 */
export function CommandLabel(props: {
  command: CommandId;
  inventory?: boolean;
  stepper?: boolean;
  size?: "small";
}) {
  const names = useNames();
  const category = () => names.commandCategory[props.command];
  return (
    <Pill
      category={category()}
      size={props.size}
      inv={props.inventory ? commandKey(props.command) : undefined}
      trailing={
        props.inventory && props.stepper !== false ? (
          <InventoryStepper command={props.command} />
        ) : undefined
      }
    >
      <PillName>
        {names.commands[props.command]}
        {/* In the small bars of the ability columns, the column header already gives the type. */}
        {props.size !== "small" && (
          <VisuallyHidden> ({names.categories[category()]})</VisuallyHidden>
        )}
      </PillName>
    </Pill>
  );
}

/** The level of an ability as one slider of circles. inventory-dom.ts handles the clicks and keys. */
function LevelPicker(props: { command: CommandId; max: number }) {
  const names = useNames();
  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={names.commands[props.command]}
      aria-valuemin={0}
      aria-valuemax={props.max}
      aria-valuenow={0}
      aria-valuetext={format(names.ui.levelValue, { count: 0, max: props.max })}
      class={cx(styles.levels, styles.levelPicker)}
      style={{ "--levels": String(props.max), "--level": "0" }}
      data-inv={commandKey(props.command)}
      data-p="slider"
      data-max={props.max}
    />
  );
}

/** An ability bar with its inventory controls: a switch in the bar, or level circles under it. */
export function AbilityInventory(props: { command: CommandId }) {
  const names = useNames();
  const max = () => maxCount(names, props.command);
  return (
    <span
      class={styles.abilityStack}
      data-inv={commandKey(props.command)}
      data-p="stack"
      data-max={Number.isFinite(max()) ? max() : undefined}
    >
      {max() === 1 ? (
        <CommandLabel command={props.command} inventory size="small" />
      ) : (
        <>
          <CommandLabel
            command={props.command}
            inventory
            stepper={false}
            size="small"
          />
          <LevelPicker command={props.command} max={max()} />
        </>
      )}
    </span>
  );
}

/** A crystal bar; with `stepper`, it has the inventory controls of the character. */
export function CrystalPill(props: {
  crystal: SkillIngredientId;
  stepper?: boolean;
}) {
  const names = useNames();
  return (
    <Pill
      class={styles.crystalPill}
      crystal={props.crystal}
      inv={props.stepper ? crystalKey(props.crystal) : undefined}
      trailing={
        props.stepper ? (
          <CountStepper
            inv={crystalKey(props.crystal)}
            name={names.crystals[props.crystal]}
          />
        ) : undefined
      }
    >
      <CrystalGem crystal={props.crystal} />
      <PillName>{names.crystals[props.crystal]}</PillName>
    </Pill>
  );
}
