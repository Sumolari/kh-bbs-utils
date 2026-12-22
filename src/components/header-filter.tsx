import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "preact/hooks";
import { LinkButton } from "@/components/ui/link-button";
import { Muted } from "@/components/ui/muted";
import { textInputClass } from "@/components/ui/text-input";
import type { CommandCategory } from "@/data/types";
import { fuzzyFilter } from "@/meld/fuzzy";
import { format } from "../lib/names";
import {
  type FilterColumn,
  filterOptions,
  updateView,
  view,
} from "./filter-state";
import styles from "./header-filter.module.css";
import { Pill, PillEnd, PillName, ToggleMark } from "./pill";

// A Preact port of src/app/meld/header-filter.tsx: the same markup, CSS and popover placement.

interface HeaderFilterText {
  filterBy: string;
  filterByCount: string;
  filterSearch: string;
  filterSearchLabel: string;
  clearFilter: string;
  noResults: string;
}

const MAX_OPTIONS = 100;
const PANEL_MARGIN = 8;
const MIN_PANEL_HEIGHT = 240;
const PANEL_WIDTH = 680;

export default function HeaderFilter(props: {
  column: FilterColumn;
  label: string;
  text: HeaderFilterText;
}) {
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = () => new Set(view()[props.column]);
  const count = () => view()[props.column].length;

  function placePanel() {
    const panel = panelRef.current;
    const box = buttonRef.current?.getBoundingClientRect();
    if (!box || !panel) return;
    const width =
      panel.offsetWidth ||
      Math.min(PANEL_WIDTH, window.innerWidth - 2 * PANEL_MARGIN);
    const left = Math.min(box.left, window.innerWidth - width - PANEL_MARGIN);
    panel.style.left = `${Math.max(PANEL_MARGIN, left)}px`;
    const below = window.innerHeight - box.bottom - PANEL_MARGIN;
    const above = box.top - PANEL_MARGIN;
    const openAbove = below < MIN_PANEL_HEIGHT && above > below;
    const space = openAbove ? above : below;
    panel.style.maxHeight = `${space - 4}px`;
    panel.style.top = openAbove
      ? `${Math.max(PANEL_MARGIN, box.top - 4 - Math.min(panel.scrollHeight || space, space - 4))}px`
      : `${box.bottom + 4}px`;
  }

  // Native listeners: "beforetoggle" and "toggle" do not bubble.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const onBeforeToggle = (event: Event) => {
      if ((event as ToggleEvent).newState === "open") placePanel();
    };
    const onToggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === "open";
      setOpen(isOpen);
      if (!isOpen) setQuery("");
    };
    panel.addEventListener("beforetoggle", onBeforeToggle);
    panel.addEventListener("toggle", onToggle);
    return () => {
      panel.removeEventListener("beforetoggle", onBeforeToggle);
      panel.removeEventListener("toggle", onToggle);
    };
  }, []);

  // After the panel content renders: its size and the input are necessary here.
  useLayoutEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", placePanel, true);
    window.addEventListener("resize", placePanel);
    placePanel();
    inputRef.current?.focus();
    return () => {
      window.removeEventListener("scroll", placePanel, true);
      window.removeEventListener("resize", placePanel);
    };
  }, [open]);

  const setSelected = (ids: string[]) => updateView({ [props.column]: ids });

  function toggle(id: string) {
    const current = view()[props.column];
    setSelected(
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  }

  // Without a search, the selected options come first so they are easy to clear.
  const matches = () => {
    const options = filterOptions()[props.column];
    const chosen = selected();
    const ordered = query
      ? options
      : [
          ...options.filter((option) => chosen.has(option.id)),
          ...options.filter((option) => !chosen.has(option.id)),
        ];
    return fuzzyFilter(ordered, (option) => option.label, query).slice(
      0,
      MAX_OPTIONS,
    );
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        class={styles.filterButton}
        data-active={count() > 0 ? "" : undefined}
        popovertarget={panelId}
        aria-expanded={open ? "true" : "false"}
        aria-label={
          count() > 0
            ? format(props.text.filterByCount, {
                column: props.label,
                count: count(),
              })
            : format(props.text.filterBy, { column: props.label })
        }
      >
        <svg viewBox="0 0 24 24" class={styles.filterIcon} aria-hidden="true">
          <path d="M3 4h18l-7 8.5V19l-4 2v-8.5z" fill="currentColor" />
        </svg>
        {count() > 0 && <span aria-hidden="true">{count()}</span>}
      </button>
      <div
        ref={panelRef}
        id={panelId}
        popover="auto"
        class={styles.filterPanel}
      >
        {/* The options exist only while the panel is open: the static HTML stays small. */}
        {open && (
          <>
            <div class={styles.filterBar}>
              <input
                ref={inputRef}
                class={textInputClass}
                type="search"
                placeholder={props.text.filterSearch}
                aria-label={format(props.text.filterSearchLabel, {
                  column: props.label,
                })}
                value={query}
                onInput={(event) => setQuery(event.currentTarget.value)}
              />
              <LinkButton
                disabled={count() === 0}
                onClick={() => setSelected([])}
              >
                {props.text.clearFilter}
              </LinkButton>
            </div>
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset does not shrink in a flex column, so the list could not scroll. */}
            <div
              role="group"
              aria-label={props.label}
              class={styles.filterOptions}
            >
              {matches().length === 0 && (
                <Muted as="p">{props.text.noResults}</Muted>
              )}
              {matches().map((option) => (
                <label key={option.id} class={styles.toggleOption}>
                  <input
                    type="checkbox"
                    checked={selected().has(option.id)}
                    onChange={() => toggle(option.id)}
                  />
                  <Pill
                    category={option.category as CommandCategory}
                    trailing={
                      <PillEnd>
                        <ToggleMark on={selected().has(option.id)} />
                      </PillEnd>
                    }
                  >
                    <PillName>{option.label}</PillName>
                  </Pill>
                </label>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
}
