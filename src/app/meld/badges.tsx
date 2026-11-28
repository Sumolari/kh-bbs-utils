import type { PropsWithChildren, ReactNode } from "react";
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

const ICONS: Record<CommandCategory, ReactNode> = {
  attack: <path d="M13 3 5 11M4 8.5 7.5 12M3 13l1.5-1.5" />,
  magic: (
    <path
      className={styles.iconFill}
      d="M8 1.5 9.4 6.6 14.5 8 9.4 9.4 8 14.5 6.6 9.4 1.5 8l5.1-1.4Z"
    />
  ),
  item: (
    <>
      <circle cx="8" cy="10" r="4" />
      <path d="M6.5 2.5h3M7 2.5V6M9 2.5V6" />
    </>
  ),
  support: (
    <path
      className={styles.iconFill}
      d="M8 14 2.6 8.6a3 3 0 0 1 5.4-4 3 3 0 0 1 5.4 4Z"
    />
  ),
  movement: <path d="m3 4 4 4-4 4M9 4l4 4-4 4" />,
  defense: (
    <path d="M8 1.5 13.5 3.5V8c0 3-2.5 5.5-5.5 6.5C5 13.5 2.5 11 2.5 8V3.5Z" />
  ),
  reprisal: <path d="M12.6 10A5 5 0 1 1 12 5M12.5 2v3.5H9" />,
  shotlock: (
    <>
      <circle cx="8" cy="8" r="4.5" />
      <path d="M8 1v3M8 12v3M1 8h3M12 8h3" />
    </>
  ),
  dLink: (
    <path d="M6.5 9.5l3-3M7 4.5 8.5 3a2.5 2.5 0 0 1 4.5 4.5L11.5 9M9 11.5 7.5 13A2.5 2.5 0 0 1 3 8.5L4.5 7" />
  ),
  finish: (
    <path className={styles.iconFill} d="M9 1 3 9h4.5l-1 6L13 6.5H8.5Z" />
  ),
  ability: <path d="M8 1.5 14 8l-6 6.5L2 8Z" />,
};

export function categoryOf(command: CommandId): CommandCategory {
  return COMMAND_CATEGORIES[command];
}

export function CategoryIcon({ category }: { category: CommandCategory }) {
  return (
    <svg
      className={styles.categoryIcon}
      data-category={category}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[category]}
    </svg>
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
