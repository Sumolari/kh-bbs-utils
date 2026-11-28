import type { PropsWithChildren } from "react";
import styles from "./checkbox.module.css";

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
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {children}
    </label>
  );
}
