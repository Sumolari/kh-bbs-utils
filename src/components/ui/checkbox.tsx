import type { ComponentChildren } from "preact";
import styles from "./checkbox.module.css";
import type { DataAttributes, ElementProps } from "./props";

/** A checkbox with its label; the whole label is the target. The props go to the input. */
export function Checkbox({
  children,
  ...props
}: DataAttributes & {
  checked?: boolean;
  onChange?: (event: Event & { currentTarget: HTMLInputElement }) => void;
  children: ComponentChildren;
}) {
  return (
    <label class={styles.checkbox}>
      <input type="checkbox" class={styles.box} {...props} />
      {children}
    </label>
  );
}

/**
 * A checkbox for an option in the URL: a link to the page with the other value, so it works
 * without JavaScript. It looks the same as Checkbox.
 */
export function CheckboxLink({
  checked,
  children,
  ...props
}: ElementProps<"a"> & { checked: boolean; children: ComponentChildren }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: an input cannot be a link; see the comment above.
    <a
      role="checkbox"
      aria-checked={checked ? "true" : "false"}
      class={styles.checkbox}
      {...props}
    >
      <span class={styles.box} />
      {children}
    </a>
  );
}
