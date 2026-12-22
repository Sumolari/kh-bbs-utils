import { cx } from "@/lib/cx";
import styles from "./button.module.css";
import type { ElementProps } from "./props";

/** For elements that must look like a button but cannot be one: a link, or the label of a file input. */
export const buttonClass = styles.button;

export function Button({
  type = "button",
  class: className,
  tint,
  size,
  ...props
}: ElementProps<"button"> & {
  // The color when the button has the cursor; red when not given. "danger" is for actions that delete data.
  tint?: "green" | "danger";
  size?: "small";
}) {
  return (
    <button
      type={type}
      class={cx(styles.button, className)}
      data-tint={tint}
      data-size={size}
      {...props}
    />
  );
}
