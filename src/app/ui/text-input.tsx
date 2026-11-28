import type { ComponentProps } from "react";
import { cx } from "./class-names";
import styles from "./text-input.module.css";

/** A text or search field in the page style. */
export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input className={cx(styles.input, className)} {...props} />;
}
