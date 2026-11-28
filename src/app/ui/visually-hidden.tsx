import type { ComponentProps } from "react";
import styles from "./visually-hidden.module.css";

/** For elements other than a span that only screen readers must read (a legend, a caption, a file input). */
export const visuallyHidden = styles.visuallyHidden;

/** Text that only screen readers read. */
export function VisuallyHidden(props: ComponentProps<"span">) {
  return <span className={styles.visuallyHidden} {...props} />;
}
