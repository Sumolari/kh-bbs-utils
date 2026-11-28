import type { ComponentProps } from "react";
import styles from "./button.module.css";

// For elements that must look like a button but cannot be one, such as the <label> of a file input.
export const buttonClassName = styles.button;

export function Button({
  type = "button",
  className,
  tint,
  size,
  ...props
}: ComponentProps<"button"> & {
  // The color when the button has the cursor; red when not given. "danger" is for actions that delete data.
  tint?: "green" | "danger";
  size?: "small";
}) {
  return (
    <button
      type={type}
      className={className ? `${styles.button} ${className}` : styles.button}
      data-tint={tint}
      data-size={size}
      {...props}
    />
  );
}
