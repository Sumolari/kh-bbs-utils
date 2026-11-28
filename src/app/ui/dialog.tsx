import type { ComponentProps } from "react";
import styles from "./dialog.module.css";
import shapes from "./shapes.module.css";

/** A modal dialog in the style of the game menus; put a <form method="dialog"> inside it. */
export function Dialog(props: ComponentProps<"dialog">) {
  return <dialog className={styles.dialog} {...props} />;
}

/** The red title bar of a dialog, with a slanted end. */
export function DialogTitle(props: ComponentProps<"h2">) {
  return <h2 className={`${styles.title} ${shapes.slant}`} {...props} />;
}

/** The buttons at the end of a dialog. */
export function DialogActions(props: ComponentProps<"div">) {
  return <div className={styles.actions} {...props} />;
}
