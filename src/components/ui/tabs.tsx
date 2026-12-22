import type { ComponentChildren } from "preact";
import type { DataAttributes } from "./props";
import shapes from "./shapes.module.css";
import styles from "./tabs.module.css";
import { VisuallyHidden } from "./visually-hidden";

// WAI-ARIA tabs made of links, so they work without JavaScript. src/components/navigation.ts
// adds the keyboard, and switches the panels that are in the page. The ids connect the parts:
// tab-<id>, panel-<id> and tab-hint-<id>.

export function TabList(props: { label: string; children: ComponentChildren }) {
  return (
    <div role="tablist" aria-label={props.label} class={styles.tabs}>
      {props.children}
    </div>
  );
}

/**
 * A tab. `disabledHint`: the tab cannot open now, and this is why; the tab then has no URL, so it
 * does not open. Put a TabHint with the same text after the tab list.
 */
export function Tab({
  tab,
  selected,
  disabledHint,
  children,
  ...props
}: DataAttributes & {
  tab: string;
  selected: boolean;
  href: string;
  disabledHint?: string;
  children: ComponentChildren;
}) {
  const id = `tab-${tab}`;
  const className = `${styles.tab} ${shapes.slantBefore}`;
  return disabledHint === undefined ? (
    <a
      id={id}
      role="tab"
      aria-selected={selected ? "true" : "false"}
      aria-controls={`panel-${tab}`}
      tabindex={0}
      class={className}
      data-tab={tab}
      {...props}
    >
      {children}
    </a>
  ) : (
    // biome-ignore lint/a11y/useValidAnchor: a disabled tab has no URL, so it does not open (see above).
    <a
      id={id}
      role="tab"
      aria-selected="false"
      aria-disabled="true"
      aria-describedby={`tab-hint-${tab}`}
      title={disabledHint}
      tabindex={0}
      class={className}
      data-tab={tab}
    >
      {children}
    </a>
  );
}

/** The reason why a tab cannot open, for screen readers. */
export function TabHint(props: { tab: string; children: ComponentChildren }) {
  return (
    <VisuallyHidden id={`tab-hint-${props.tab}`}>
      {props.children}
    </VisuallyHidden>
  );
}

/**
 * The panel of a tab, with a heading for screen readers. Tab after the tab list moves the focus to
 * it. A hidden panel keeps its layout (tabs.module.css), so it is also inert.
 */
export function TabPanel(props: {
  tab: string;
  label: string;
  selected: boolean;
  children: ComponentChildren;
}) {
  return (
    <section
      id={`panel-${props.tab}`}
      role="tabpanel"
      aria-labelledby={`tab-${props.tab}`}
      class={styles.panel}
      tabindex={0}
      hidden={!props.selected}
      inert={!props.selected}
      data-panel={props.tab}
    >
      <VisuallyHidden as="h2">{props.label}</VisuallyHidden>
      {props.children}
    </section>
  );
}
