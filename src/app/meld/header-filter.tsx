import { type ToggleEvent, useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LinkButton } from "@/app/ui/link-button";
import { Muted } from "@/app/ui/muted";
import { TextInput } from "@/app/ui/text-input";
import type { CommandCategory } from "@/data/types";
import { fuzzyFilter } from "@/meld/fuzzy";
import styles from "./header-filter.module.css";
import { Pill, PillEnd, PillName, ToggleMark } from "./pill";

export interface FilterOption<T extends string> {
  id: T;
  label: string;
  category?: CommandCategory;
}

const MAX_OPTIONS = 100;
const PANEL_MARGIN = 8;
const MIN_PANEL_HEIGHT = 240;
const PANEL_WIDTH = 680;

function FunnelIcon() {
  return (
    <svg viewBox="0 0 24 24" className={styles.filterIcon} aria-hidden="true">
      <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" fill="currentColor" />
    </svg>
  );
}

/**
 * A filter button for a table header. The panel is a native popover: it is not clipped by the
 * scrolling table, and Escape or a click outside closes it and returns the focus to the button.
 */
export function HeaderFilter<T extends string>({
  column,
  options,
  selected,
  onChange,
}: {
  column: string;
  options: readonly FilterOption<T>[];
  selected: ReadonlySet<T>;
  onChange: (next: Set<T>) => void;
}) {
  const { t } = useTranslation("ui");
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  // The panel is fixed in the top layer, so it moves with its button when the page or the table scrolls.
  function placePanel() {
    const button = buttonRef.current?.getBoundingClientRect();
    const panel = panelRef.current;
    if (!button || !panel) return;
    // Before the panel opens it has no size, so the width comes from the CSS rule (min(300px, 100vw - 16px)).
    const width =
      panel.offsetWidth ||
      Math.min(PANEL_WIDTH, window.innerWidth - 2 * PANEL_MARGIN);
    const left = Math.min(
      button.left,
      window.innerWidth - width - PANEL_MARGIN,
    );
    panel.style.left = `${Math.max(PANEL_MARGIN, left)}px`;
    // Open below the button, or above it when there is more space there; never past the window.
    const below = window.innerHeight - button.bottom - PANEL_MARGIN;
    const above = button.top - PANEL_MARGIN;
    const openAbove = below < MIN_PANEL_HEIGHT && above > below;
    const space = openAbove ? above : below;
    panel.style.maxHeight = `${space - 4}px`;
    panel.style.top = openAbove
      ? `${Math.max(PANEL_MARGIN, button.top - 4 - Math.min(panel.scrollHeight || space, space - 4))}px`
      : `${button.bottom + 4}px`;
  }

  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", placePanel, true);
    window.addEventListener("resize", placePanel);
    return () => {
      window.removeEventListener("scroll", placePanel, true);
      window.removeEventListener("resize", placePanel);
    };
  });

  // "beforetoggle" runs before the first paint of the open panel, so it never shows in the wrong place.
  function onBeforeToggle(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState === "open") placePanel();
  }

  function onToggle(event: ToggleEvent<HTMLDivElement>) {
    const isOpen = event.newState === "open";
    setOpen(isOpen);
    if (!isOpen) {
      setQuery("");
      return;
    }
    // Again with the real size: above the button, the top depends on the panel height.
    placePanel();
    inputRef.current?.focus();
  }

  function toggle(id: T) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  }

  // Without a search, the selected options come first so they are easy to clear.
  const ordered = query
    ? options
    : [
        ...options.filter((option) => selected.has(option.id)),
        ...options.filter((option) => !selected.has(option.id)),
      ];
  const matches = fuzzyFilter(ordered, (option) => option.label, query).slice(
    0,
    MAX_OPTIONS,
  );
  const count = selected.size;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.filterButton}
        data-active={count > 0 || undefined}
        popoverTarget={panelId}
        aria-expanded={open}
        aria-label={
          count > 0
            ? t(($) => $.filterByCount, { column, count })
            : t(($) => $.filterBy, { column })
        }
      >
        <FunnelIcon />
        {count > 0 && <span aria-hidden="true">{count}</span>}
      </button>
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        className={styles.filterPanel}
        onBeforeToggle={onBeforeToggle}
        onToggle={onToggle}
      >
        <div className={styles.filterBar}>
          <TextInput
            ref={inputRef}
            type="search"
            placeholder={t(($) => $.filterSearch)}
            aria-label={t(($) => $.filterSearchLabel, { column })}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <LinkButton
            disabled={count === 0}
            onClick={() => onChange(new Set())}
          >
            {t(($) => $.clearFilter)}
          </LinkButton>
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: a fieldset does not shrink in a flex column, so the list could not scroll. */}
        <div role="group" aria-label={column} className={styles.filterOptions}>
          {matches.length === 0 && (
            <Muted as="p">{t(($) => $.noResults)}</Muted>
          )}
          {matches.map((option) => {
            const on = selected.has(option.id);
            return (
              // The transparent checkbox covers the pill: it gets the clicks and the state; ToggleMark shows it.
              <label key={option.id} className={styles.toggleOption}>
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggle(option.id)}
                />
                <Pill
                  category={option.category}
                  trailing={
                    <PillEnd>
                      <ToggleMark on={on} />
                    </PillEnd>
                  }
                >
                  <PillName>{option.label}</PillName>
                </Pill>
              </label>
            );
          })}
        </div>
      </div>
    </>
  );
}
