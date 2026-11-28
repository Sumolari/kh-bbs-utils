import type { PropsWithChildren, ReactNode } from "react";
import { cx } from "./class-names";
import styles from "./disclosure.module.css";

/** A block that opens and closes, with a ▸ / ▾ mark before its summary. */
export function Disclosure({
  summary,
  tone,
  className,
  children,
}: PropsWithChildren<{
  summary: ReactNode;
  // "warning": the summary is in the warning color (for example unconfirmed data).
  tone?: "warning";
  className?: string;
}>) {
  return (
    <details className={cx(styles.disclosure, className)} data-tone={tone}>
      <summary>{summary}</summary>
      {children}
    </details>
  );
}
