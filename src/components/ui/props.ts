import type { ComponentProps, JSX } from "preact";

// Preact types some elements as a union, such as an input for each type: Omit on each member keeps
// the union.
type DistributiveOmit<T, Key extends PropertyKey> = T extends unknown
  ? Omit<T, Key>
  : never;

/** The props of an element, with one class string: the components add their own class to it. */
export type ElementProps<Tag extends keyof JSX.IntrinsicElements> =
  DistributiveOmit<ComponentProps<Tag>, "class" | "className"> & {
    class?: string;
  };

/** data-* attributes, which the scripts use to find the elements. */
export type DataAttributes = { [name: `data-${string}`]: string | undefined };
