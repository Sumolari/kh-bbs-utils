import type { PropsWithChildren } from "react";
import styles from "./checkbox.module.css";
import { QueryLink } from "./query-link";

/** A checkbox with its label; the whole label is the target. */
export function Checkbox({
  checked,
  onChange,
  children,
}: PropsWithChildren<{
  checked: boolean;
  onChange: (checked: boolean) => void;
}>) {
  return (
    <label className={styles.checkbox}>
      <input
        type="checkbox"
        className={styles.box}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {children}
    </label>
  );
}

/**
 * A checkbox for an option in the URL: a link to the page with the other value (see query-link.tsx).
 * It looks the same as Checkbox.
 */
export function CheckboxLink({
  checked,
  href,
  children,
}: PropsWithChildren<{ checked: boolean; href: string }>) {
  return (
    <QueryLink
      href={href}
      role="checkbox"
      aria-checked={checked}
      className={styles.checkbox}
    >
      <span className={styles.box} />
      {children}
    </QueryLink>
  );
}
