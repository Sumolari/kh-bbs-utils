import type { KeyboardEvent, MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { VisuallyHidden } from "@/app/ui/visually-hidden";
import type { CommandId, SkillIngredientId } from "@/data/types";
import { maxCount } from "@/meld/abilities";
import { changeCommandCount, changeCrystalCount } from "@/meld/inventory";
import { CategoryName, CrystalPill, categoryOf } from "./badges";
import styles from "./command-label.module.css";
import { useMeld, useNames, useOptionalMeld } from "./meld-context";
import {
  Pill,
  PillButton,
  PillCount,
  PillEnd,
  PillName,
  PillSwitch,
} from "./pill";

export function CountStepper({
  name,
  count,
  max,
  onChange,
}: {
  name: string;
  count: number;
  // Abilities have a maximum level; other counts have none.
  max?: number;
  onChange: (delta: number) => void;
}) {
  const { t } = useTranslation("ui");
  const label =
    max === undefined
      ? t(($) => $.countLabel, { name, count })
      : t(($) => $.levelLabel, { name, count, max });

  return (
    <PillEnd role="group" aria-label={label} wide={max !== undefined}>
      <PillButton
        aria-label={t(($) => $.removeOne, { name })}
        disabled={count === 0}
        onClick={() => onChange(-1)}
      >
        <span aria-hidden>−</span>
      </PillButton>
      <PillCount aria-live="polite" owned={count > 0}>
        <VisuallyHidden>{label}</VisuallyHidden>
        {max === undefined ? (
          <span aria-hidden>{count}</span>
        ) : (
          <LevelDots count={count} max={max} />
        )}
      </PillCount>
      <PillButton
        aria-label={t(($) => $.addOne, { name })}
        disabled={max !== undefined && count >= max}
        onClick={() => onChange(1)}
      >
        <span aria-hidden>+</span>
      </PillButton>
    </PillEnd>
  );
}

/** One circle for each level, filled up to the count. */
function LevelDots({ count, max }: { count: number; max: number }) {
  return (
    <span className={styles.levelDots} aria-hidden>
      {Array.from({ length: max }, (_, level) => (
        <span
          // The levels never change order.
          // biome-ignore lint/suspicious/noArrayIndexKey: see the comment above.
          key={level}
          className={styles.levelDot}
          data-on={level < count || undefined}
        />
      ))}
    </span>
  );
}

/** An on/off switch for an ability that does not stack (maximum level 1). */
function AbilitySwitch({
  name,
  owned,
  onChange,
}: {
  name: string;
  owned: boolean;
  onChange: (owned: boolean) => void;
}) {
  const { t } = useTranslation("ui");
  return (
    <PillEnd>
      <PillSwitch
        on={owned}
        label={t(($) => $.abilityOwned, { name })}
        onChange={onChange}
      />
    </PillEnd>
  );
}

export function InventoryStepper({ command }: { command: CommandId }) {
  const { inventory, updateInventory } = useMeld();
  const names = useNames();
  const count = inventory.commands[command] ?? 0;
  const max = maxCount(command);

  if (max === 1) {
    return (
      <AbilitySwitch
        name={names.command(command)}
        owned={count > 0}
        onChange={(owned) =>
          updateInventory((current) =>
            changeCommandCount(current, command, owned ? 1 : -1),
          )
        }
      />
    );
  }
  return (
    <CountStepper
      name={names.command(command)}
      count={count}
      max={Number.isFinite(max) ? max : undefined}
      onChange={(delta) =>
        updateInventory((current) =>
          changeCommandCount(current, command, delta),
        )
      }
    />
  );
}

const LEVEL_KEYS: Record<string, (count: number, max: number) => number> = {
  ArrowRight: (count) => count + 1,
  ArrowUp: (count) => count + 1,
  ArrowLeft: (count) => count - 1,
  ArrowDown: (count) => count - 1,
  Home: () => 0,
  End: (_, max) => max,
};

/**
 * The level of an ability as a row of circles: one slider, so the whole row is one large target.
 * A click on an empty circle fills up to it; a click on a filled circle empties it and the circles
 * after it. The arrow keys, Home and End change the level by keyboard.
 */
export function LevelPicker({ command }: { command: CommandId }) {
  const { t } = useTranslation("ui");
  const { inventory, updateInventory } = useMeld();
  const names = useNames();
  const name = names.command(command);
  const count = inventory.commands[command] ?? 0;
  const max = maxCount(command);

  function setLevel(level: number) {
    const next = Math.max(0, Math.min(max, level));
    updateInventory((current) =>
      changeCommandCount(
        current,
        command,
        next - (current.commands[command] ?? 0),
      ),
    );
  }

  function onClick(event: MouseEvent<HTMLSpanElement>) {
    const circle = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-level]",
    );
    if (!circle) return;
    const level = Number(circle.dataset.level);
    setLevel(level <= count ? level - 1 : level);
  }

  function onKeyDown(event: KeyboardEvent<HTMLSpanElement>) {
    const next = LEVEL_KEYS[event.key];
    if (!next) return;
    event.preventDefault();
    setLevel(next(count, max));
  }

  return (
    <span
      role="slider"
      tabIndex={0}
      aria-label={name}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={count}
      aria-valuetext={t(($) => $.levelValue, { count, max })}
      className={styles.levelPicker}
      data-owned={count > 0 || undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: max }, (_, index) => index + 1).map((level) => (
        <span key={level} className={styles.levelSlot} data-level={level}>
          <span
            className={styles.levelDot}
            data-on={level <= count || undefined}
          />
        </span>
      ))}
    </span>
  );
}

/**
 * An ability bar with its inventory controls. The on/off switch fits in the bar; the level circles go
 * on a second line, so the bar stays narrow.
 */
export function AbilityInventory({ command }: { command: CommandId }) {
  const { inventory } = useMeld();
  const max = maxCount(command);
  // At the maximum level, more copies do nothing, so the ability is dimmed.
  const complete = (inventory.commands[command] ?? 0) >= max;
  return (
    <span className={styles.abilityStack} data-complete={complete || undefined}>
      {max === 1 ? (
        <CommandLabel command={command} size="small" />
      ) : (
        <>
          <CommandLabel command={command} size="small" stepper={false} />
          <span className={styles.abilityControls}>
            <LevelPicker command={command} />
          </span>
        </>
      )}
    </span>
  );
}

/** A crystal bar with the inventory controls of the selected character. */
export function CrystalInventoryPill({
  crystal,
}: {
  crystal: SkillIngredientId;
}) {
  const { inventory, updateInventory } = useMeld();
  const names = useNames();
  const count = inventory.crystals[crystal] ?? 0;
  return (
    <CrystalPill crystal={crystal} owned={count > 0}>
      <CountStepper
        name={names.crystal(crystal)}
        count={count}
        onChange={(delta) =>
          updateInventory((current) =>
            changeCrystalCount(current, crystal, delta),
          )
        }
      />
    </CrystalPill>
  );
}

/**
 * A command bar. With a selected character it can show the owned outline and the inventory controls;
 * `inventory={false}` shows neither (for example the results in the recipe table).
 */
export function CommandLabel({
  command,
  stepper = true,
  inventory = true,
  size,
}: {
  command: CommandId;
  stepper?: boolean;
  inventory?: boolean;
  size?: "small";
}) {
  const meld = useOptionalMeld();
  const names = useNames();
  const withInventory = inventory && meld !== null;
  const owned = withInventory && (meld.inventory.commands[command] ?? 0) > 0;
  const category = categoryOf(command);

  return (
    <Pill
      category={category}
      owned={owned}
      size={size}
      trailing={
        withInventory && stepper && <InventoryStepper command={command} />
      }
    >
      <PillName>
        {names.command(command)}
        <VisuallyHidden>
          {" "}
          (<CategoryName category={category} />)
        </VisuallyHidden>
      </PillName>
    </Pill>
  );
}
