import { cx } from "@/lib/cx";
import type { ElementProps } from "./props";
import styles from "./visually-hidden.module.css";

/** For an element that a script makes. */
export const visuallyHidden = styles.visuallyHidden;

/** Content that only screen readers read: a span, or another element such as a heading or a caption. */
export function VisuallyHidden({
  as: Tag = "span",
  ...props
}: ElementProps<"span"> & { as?: "span" | "h2" | "legend" | "caption" }) {
  // The element types differ only in their ref and role, which no caller gives.
  const Element = Tag as "span";
  return <Element {...props} class={cx(styles.visuallyHidden, props.class)} />;
}
