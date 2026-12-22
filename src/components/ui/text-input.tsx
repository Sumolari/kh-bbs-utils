import { cx } from "@/lib/cx";
import type { ElementProps } from "./props";
import styles from "./text-input.module.css";

/** For an input that needs a ref: a function component does not get the ref. */
export const textInputClass = styles.input;

/** A text or search field in the page style. */
export function TextInput(props: ElementProps<"input">) {
  return <input {...props} class={cx(styles.input, props.class)} />;
}
