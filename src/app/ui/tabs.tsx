import { type KeyboardEvent, type PropsWithChildren, useRef } from "react";
import { QueryLink, useHydrated } from "./query-link";
import shapes from "./shapes.module.css";
import styles from "./tabs.module.css";
import { VisuallyHidden } from "./visually-hidden";

export interface TabItem<T extends string> {
  id: T;
  label: string;
  // The URL of the page with this tab open.
  href: string;
  // Set when the tab cannot open now: the reason, as a tooltip and for screen readers.
  disabledHint?: string;
}

const tabId = (idPrefix: string, tab: string) => `${idPrefix}-tab-${tab}`;
const panelId = (idPrefix: string, tab: string) => `${idPrefix}-panel-${tab}`;
const hintId = (idPrefix: string, tab: string) => `${idPrefix}-hint-${tab}`;

/**
 * WAI-ARIA tabs made of links: the arrow keys, Home and End move between the
 * tabs and open them. Until hydration, Tab reaches each tab, because the
 * arrow keys need JavaScript.
 */
export function Tabs<T extends string>({
  idPrefix,
  label,
  tabs,
  selected,
}: {
  idPrefix: string;
  label: string;
  tabs: readonly TabItem<T>[];
  selected: T;
}) {
  const hydrated = useHydrated();
  const links = useRef(new Map<T, HTMLAnchorElement>());

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const focused = tabs.findIndex(
      (tab) => links.current.get(tab.id) === event.target,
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
    const link = links.current.get(next.id);
    link?.focus();
    if (!next.disabledHint) link?.click();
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
          const props = {
            ref: (link: HTMLAnchorElement | null) => {
              if (link) links.current.set(tab.id, link);
              return () => {
                links.current.delete(tab.id);
              };
            },
            id: tabId(idPrefix, tab.id),
            role: "tab",
            "aria-selected": tab.id === selected,
            "aria-controls":
              tab.id === selected ? panelId(idPrefix, tab.id) : undefined,
            tabIndex: !hydrated || tab.id === selected ? 0 : -1,
            className: `${styles.tab} ${shapes.slantBefore}`,
            children: tab.label,
          };
          // A disabled tab has no URL, so it does not open.
          return disabled ? (
            <a
              key={tab.id}
              {...props}
              aria-disabled
              aria-describedby={hintId(idPrefix, tab.id)}
              title={tab.disabledHint}
            />
          ) : (
            <QueryLink key={tab.id} {...props} href={tab.href} />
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
