import type { ComponentChildren } from "preact";
import { cx } from "@/lib/cx";
import styles from "./disclosure.module.css";

/** A block that opens and closes, with a ▸ / ▾ mark before its summary. */
export function Disclosure(props: {
  summary: ComponentChildren;
  // "warning": the summary is in the warning color (for example unconfirmed data).
  tone?: "warning";
  class?: string;
  children: ComponentChildren;
}) {
  return (
    <details class={cx(styles.disclosure, props.class)} data-tone={props.tone}>
      <summary>{props.summary}</summary>
      {props.children}
    </details>
  );
}
