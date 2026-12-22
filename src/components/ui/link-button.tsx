import { cx } from "@/lib/cx";
import styles from "./link-button.module.css";
import type { ElementProps } from "./props";

/** A small action that looks like a link, for example "Quitar este filtro". */
export function LinkButton(props: Omit<ElementProps<"button">, "type">) {
  return (
    <button
      type="button"
      {...props}
      class={cx(styles.linkButton, props.class)}
    />
  );
}
