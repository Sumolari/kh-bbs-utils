import type { ComponentProps } from "react";
import styles from "./muted.module.css";

/** Secondary text, for example a count or "Sin resultados". */
export function Muted({
  as: Tag = "span",
  ...props
}: Omit<ComponentProps<"span">, "ref"> & { as?: "span" | "p" | "output" }) {
  return <Tag className={styles.muted} {...props} />;
}
