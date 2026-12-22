/** One class attribute from several classes; Solid accepts an array, Preact does not. */
export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}
