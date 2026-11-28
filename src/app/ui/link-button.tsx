import type { ComponentProps } from "react";
import styles from "./link-button.module.css";

/** A small action that looks like a link, for example "Quitar este filtro". */
export function LinkButton(props: ComponentProps<"button">) {
  return <button type="button" className={styles.linkButton} {...props} />;
}
