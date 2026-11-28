import type { ComponentProps } from "react";
import styles from "./stack.module.css";

/** Blocks one under the other, with the standard gap. */
export function Stack(props: ComponentProps<"div">) {
  return <div className={styles.stack} {...props} />;
}
