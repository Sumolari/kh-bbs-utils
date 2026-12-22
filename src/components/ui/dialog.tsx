import { cx } from "@/lib/cx";
import styles from "./dialog.module.css";
import type { ElementProps } from "./props";
import shapes from "./shapes.module.css";

/** For a dialog that a script makes. */
export const dialogClass = styles.dialog;

/** A modal dialog in the style of the game menus; put a <form method="dialog"> inside it. */
export function Dialog(props: ElementProps<"dialog">) {
  return <dialog {...props} class={cx(styles.dialog, props.class)} />;
}

/** The red title bar of a dialog, with a slanted end. */
export function DialogTitle(props: ElementProps<"h2">) {
  return <h2 {...props} class={cx(styles.title, shapes.slant, props.class)} />;
}

/** The buttons at the end of a dialog. */
export function DialogActions(props: ElementProps<"div">) {
  return <div {...props} class={cx(styles.actions, props.class)} />;
}
