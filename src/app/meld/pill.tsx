import type {
  ComponentProps,
  HTMLAttributes,
  PropsWithChildren,
  ReactNode,
} from "react";
import { cx } from "@/app/ui/class-names";
import shapes from "@/app/ui/shapes.module.css";
import { VisuallyHidden } from "@/app/ui/visually-hidden";
import type { CommandCategory } from "@/data/types";
import { CategoryIcon } from "./badges";
import styles from "./pill.module.css";

/**
 * The command bar shape of the game: diagonal top-left corner, round right end, colored by type.
 * `trailing` goes at the round end (inside a PillEnd, so a round button there is concentric).
 */
export function Pill({
  category,
  owned = false,
  size,
  tint,
  className,
  trailing,
  children,
  ...props
}: PropsWithChildren<
  {
    category?: CommandCategory;
    owned?: boolean;
    // "small": for table cells.
    size?: "small";
    // "other": purple for every type (applied filters).
    tint?: "other";
    trailing?: ReactNode;
  } & HTMLAttributes<HTMLSpanElement>
>) {
  return (
    <span
      className={cx(
        styles.commandLabel,
        shapes.cutBefore,
        shapes.cutLine,
        className,
      )}
      data-category={category}
      data-owned={owned || undefined}
      data-size={size}
      data-tint={tint}
      {...props}
    >
      {category && <CategoryIcon category={category} />}
      {children}
      {trailing}
    </span>
  );
}

/** The name in a Pill. */
export function PillName(props: ComponentProps<"span">) {
  return <span className={styles.commandName} {...props} />;
}

/** The trailing controls of a Pill. `wide`: more room around wide content, such as the level circles. */
export function PillEnd({
  wide = false,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { wide?: boolean }) {
  return (
    <span className={styles.stepper} data-wide={wide || undefined} {...props} />
  );
}

/** A round button at the end of a Pill (−, + or ×). As a span it is only a picture (the legend). */
export function PillButton({
  as = "button",
  ...props
}: ComponentProps<"button"> & { as?: "button" | "span" }) {
  if (as === "span") {
    return (
      <span
        className={styles.stepperButton}
        {...(props as ComponentProps<"span">)}
      />
    );
  }
  return <button type="button" className={styles.stepperButton} {...props} />;
}

/** The count between the − and + buttons; yellow when the inventory has some. */
export function PillCount({
  as: Tag = "output",
  owned,
  ...props
}: Omit<ComponentProps<"output">, "ref"> & {
  as?: "output" | "span";
  owned: boolean;
}) {
  return (
    <Tag className={owned ? styles.countOwned : styles.count} {...props} />
  );
}

/** The round on/off mark (a yellow ✓ when on), for a switch button or next to a hidden checkbox. */
export function ToggleMark({ on }: { on: boolean }) {
  return (
    <span className={styles.toggleMark} data-on={on || undefined} aria-hidden>
      {on ? "✓" : ""}
    </span>
  );
}

/** An on/off switch that shows only its ToggleMark. */
export function PillSwitch({
  on,
  label,
  onChange,
}: {
  on: boolean;
  label: string;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={styles.toggleButton}
      onClick={() => onChange(!on)}
    >
      <ToggleMark on={on} />
    </button>
  );
}

/** Sighted users see the symbol; screen readers read the label instead. */
export function SymbolText({
  symbol,
  label,
}: {
  symbol: ReactNode;
  label: ReactNode;
}) {
  return (
    <>
      <span aria-hidden="true">{symbol}</span>
      <VisuallyHidden>{label}</VisuallyHidden>
    </>
  );
}
