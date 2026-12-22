import { cx } from "@/lib/cx";
import type { ElementProps } from "./props";
import styles from "./stack.module.css";

/** Blocks one under the other, with the standard gap. */
export function Stack(props: ElementProps<"div">) {
  return <div {...props} class={cx(styles.stack, props.class)} />;
}
