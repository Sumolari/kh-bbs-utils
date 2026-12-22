import { cx } from "@/lib/cx";
import styles from "./muted.module.css";
import type { ElementProps } from "./props";

/** Secondary text, for example a count or "Sin resultados". */
export function Muted({
  as: Tag = "span",
  ...props
}: ElementProps<"span"> & { as?: "span" | "p" | "output" }) {
  // The element types differ only in their ref, which no caller gives.
  const Element = Tag as "span";
  return <Element {...props} class={cx(styles.muted, props.class)} />;
}
