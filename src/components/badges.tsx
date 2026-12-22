import type { SkillIngredientId } from "@/data/types";
import { cx } from "@/lib/cx";
import styles from "./badges.module.css";

/** The icon of a command type. Decorative: the text next to it gives the type. */
export function CategoryIcon(props: { category: string }) {
  return (
    <span
      class={styles.categoryIcon}
      data-icon={props.category}
      aria-hidden="true"
    />
  );
}

/** The gem of a crystal, in its color. Decorative: the text next to it gives the name. */
export function CrystalGem(props: {
  crystal: SkillIngredientId;
  class?: string;
}) {
  return (
    <span
      class={cx(styles.crystalGem, props.class)}
      data-crystal={props.crystal}
      aria-hidden="true"
    />
  );
}
