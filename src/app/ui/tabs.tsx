import type { KeyboardEvent, PropsWithChildren } from "react";
import shapes from "./shapes.module.css";
import styles from "./tabs.module.css";
import { VisuallyHidden } from "./visually-hidden";

export interface TabItem<T extends string> {
  id: T;
  label: string;
  // Set when the tab cannot open now: the reason, as a tooltip and for screen readers.
  disabledHint?: string;
}

const tabId = (idPrefix: string, tab: string) => `${idPrefix}-tab-${tab}`;
const panelId = (idPrefix: string, tab: string) => `${idPrefix}-panel-${tab}`;
const hintId = (idPrefix: string, tab: string) => `${idPrefix}-hint-${tab}`;

/** WAI-ARIA tabs: the arrow keys, Home and End move between the tabs and open them. */
export function Tabs<T extends string>({
  idPrefix,
  label,
  tabs,
  selected,
  onSelect,
}: {
  idPrefix: string;
  label: string;
  tabs: readonly TabItem<T>[];
  selected: T;
  onSelect: (tab: T) => void;
}) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const focused = tabs.findIndex(
      (tab) => document.activeElement?.id === tabId(idPrefix, tab.id),
    );
    const index =
      focused === -1 ? tabs.findIndex((tab) => tab.id === selected) : focused;
    const nextIndex = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (nextIndex === undefined) return;
    event.preventDefault();
    const next = tabs[nextIndex];
    // A disabled tab gets the focus, so screen readers read why, but it does not open.
    if (!next.disabledHint) onSelect(next.id);
    document.getElementById(tabId(idPrefix, next.id))?.focus();
  }

  return (
    <>
      <div
        role="tablist"
        aria-label={label}
        className={styles.tabs}
        onKeyDown={onKeyDown}
      >
        {tabs.map((tab) => {
          const disabled = tab.disabledHint !== undefined;
          return (
            <button
              key={tab.id}
              id={tabId(idPrefix, tab.id)}
              type="button"
              role="tab"
              aria-selected={tab.id === selected}
              aria-controls={
                tab.id === selected ? panelId(idPrefix, tab.id) : undefined
              }
              aria-disabled={disabled || undefined}
              aria-describedby={disabled ? hintId(idPrefix, tab.id) : undefined}
              title={tab.disabledHint}
              tabIndex={tab.id === selected ? 0 : -1}
              className={`${styles.tab} ${shapes.slantBefore}`}
              onClick={() => !disabled && onSelect(tab.id)}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {tabs.map(
        (tab) =>
          tab.disabledHint && (
            <VisuallyHidden key={tab.id} id={hintId(idPrefix, tab.id)}>
              {tab.disabledHint}
            </VisuallyHidden>
          ),
      )}
    </>
  );
}

/** The panel of the selected tab. Tab after the tab list moves the focus to it. */
export function TabPanel({
  idPrefix,
  tab,
  children,
}: PropsWithChildren<{ idPrefix: string; tab: string }>) {
  return (
    <section
      id={panelId(idPrefix, tab)}
      role="tabpanel"
      aria-labelledby={tabId(idPrefix, tab)}
      className={styles.panel}
      // WAI-ARIA tabs pattern.
      // biome-ignore lint/a11y/noNoninteractiveTabindex: see the comment above.
      tabIndex={0}
    >
      {children}
    </section>
  );
}
