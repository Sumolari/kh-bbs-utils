import type { PropsWithChildren } from "react";
import { cx } from "@/app/ui/class-names";
import { COMMAND_CATEGORIES } from "@/data/command-categories";
import { COMMAND_CATEGORY_NAMES } from "@/data/command-names";
import type {
  CommandCategory,
  CommandId,
  SkillIngredientId,
} from "@/data/types";
import styles from "./badges.module.css";
import { useNames } from "./meld-context";
import { Pill, PillName } from "./pill";

export function categoryOf(command: CommandId): CommandCategory {
  return COMMAND_CATEGORIES[command];
}

/** The icon of a command type (decorative: the text next to it gives the type). */
export function CategoryIcon({ category }: { category: CommandCategory }) {
  return (
    <span
      className={styles.categoryIcon}
      data-icon={category}
      aria-hidden="true"
    />
  );
}

export function CategoryName({ category }: { category: CommandCategory }) {
  const { lang } = useNames();
  return <>{COMMAND_CATEGORY_NAMES[category][lang]}</>;
}

/** A crystal in the same bar shape as a command; `children` go at the round end (inventory controls). */
export function CrystalPill({
  crystal,
  owned = false,
  children,
}: PropsWithChildren<{ crystal: SkillIngredientId; owned?: boolean }>) {
  const names = useNames();
  return (
    <Pill
      className={styles.crystalPill}
      data-crystal={crystal}
      owned={owned}
      trailing={children}
    >
      <CrystalGem crystal={crystal} />
      <PillName>{names.crystal(crystal)}</PillName>
    </Pill>
  );
}

/** The gem of a crystal, in its color. Decorative: the text next to it gives the name. */
export function CrystalGem({
  crystal,
  className,
}: {
  crystal: SkillIngredientId;
  className?: string;
}) {
  return (
    <span
      className={cx(styles.crystalGem, className)}
      data-crystal={crystal}
      aria-hidden="true"
    />
  );
}
