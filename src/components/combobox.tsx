import { useEffect, useId, useMemo, useState } from "preact/hooks";
import shapes from "@/components/ui/shapes.module.css";
import { TextInput } from "@/components/ui/text-input";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { fuzzyFilter } from "@/meld/fuzzy";
import { cx } from "../lib/cx";
import { format } from "../lib/names";
import { CategoryIcon } from "./badges";
import styles from "./combobox.module.css";
import { countOf, updateInventory, withCount } from "./inventory";
import { inventoryView } from "./inventory-view";
import { pageCharacter } from "./page-state";

// The "Añadir comando" field of the inventory panel: a WAI-ARIA combobox that adds one copy of the
// chosen command. Its options are the static rows of the panel (CommandGroups in
// static-parts.tsx), in alphabetical order, limited to the type of the selected type tab.

interface Option {
  id: string;
  label: string;
  category: string;
  max: number;
}

// A list in columns has room for many options.
const MAX_OPTIONS = 200;

function optionsFromRows(): Option[] {
  return [...document.querySelectorAll<HTMLElement>("li[data-command]")].map(
    (row) => ({
      id: row.dataset.command ?? "",
      label: row.dataset.label ?? "",
      category: row.dataset.category ?? "",
      max: row.dataset.max ? Number(row.dataset.max) : Number.POSITIVE_INFINITY,
    }),
  );
}

export default function Combobox(props: {
  label: string;
  placeholder: string;
  resultCount: string;
  noResults: string;
}) {
  const id = useId();
  // null: the user is not typing.
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [allOptions, setAllOptions] = useState<Option[]>([]);
  useEffect(() => setAllOptions(optionsFromRows()), []);

  const category = inventoryView().value.category;
  const options = useMemo(
    () =>
      category === null
        ? allOptions
        : allOptions.filter((option) => option.category === category),
    [allOptions, category],
  );
  const lang =
    typeof document === "undefined" ? "" : document.documentElement.lang;
  const allMatches = [
    ...fuzzyFilter(options, (option) => option.label, query ?? ""),
  ].sort((a, b) => a.label.localeCompare(b.label, lang));
  const matches = allMatches.slice(0, MAX_OPTIONS);
  const open = query !== null && matches.length > 0;
  const optionId = (index: number) => `${id}-option-${index}`;

  function moveTo(index: number) {
    const next = Math.max(0, Math.min(index, matches.length - 1));
    setActive(next);
    document
      .getElementById(optionId(next))
      ?.scrollIntoView({ block: "nearest" });
  }

  function choose(option: Option) {
    const character = pageCharacter();
    if (character) {
      const key = `command:${option.id}`;
      updateInventory(character, (inventory) =>
        withCount(
          inventory,
          key,
          Math.min(option.max, countOf(inventory, key) + 1),
        ),
      );
    }
    setQuery(null);
  }

  function onKeyDown(event: KeyboardEvent) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (query === null) {
          setQuery("");
          setActive(0);
        } else if (!event.altKey) {
          moveTo(active + 1);
        }
        break;
      case "ArrowUp":
        event.preventDefault();
        moveTo(active - 1);
        break;
      case "Home":
      case "End":
        if (open) {
          event.preventDefault();
          moveTo(event.key === "Home" ? 0 : matches.length - 1);
        }
        break;
      case "Enter":
        if (open) {
          event.preventDefault();
          const option = matches[active];
          if (option) choose(option);
        }
        break;
      case "Escape":
        if (query) {
          event.preventDefault();
          setQuery(null);
        }
        break;
    }
  }

  return (
    <div class={styles.combobox}>
      <label class={styles.fieldLabel} for={`${id}-input`}>
        {props.label}
      </label>
      <TextInput
        id={`${id}-input`}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        aria-autocomplete="list"
        aria-activedescendant={open ? optionId(active) : undefined}
        autocomplete="off"
        placeholder={props.placeholder}
        value={query ?? ""}
        onFocus={() => {
          setQuery("");
          setActive(0);
        }}
        onBlur={() => setQuery(null)}
        onInput={(event) => {
          setQuery((event.currentTarget as HTMLInputElement).value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
      />
      <div
        id={`${id}-listbox`}
        role="listbox"
        aria-label={props.label}
        class={cx(styles.listbox, styles.listboxColumns)}
        hidden={!open}
      >
        {open &&
          matches.map((option, index) => (
            // biome-ignore lint/a11y/useKeyWithClickEvents: the keyboard selects options from the input (aria-activedescendant).
            <div
              key={option.id}
              id={optionId(index)}
              role="option"
              tabIndex={-1}
              aria-selected={index === active}
              class={cx(
                styles.option,
                index === active && shapes.cut,
                index === active && shapes.cutLine,
              )}
              data-category={option.category}
              // Keep the focus in the input; the click selects the option.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(option)}
              onPointerMove={() => setActive(index)}
            >
              <span class={styles.optionLabel}>
                <CategoryIcon category={option.category} />
                {option.label}
              </span>
            </div>
          ))}
      </div>
      <VisuallyHidden aria-live="polite">
        {query
          ? allMatches.length
            ? format(props.resultCount, { count: allMatches.length })
            : props.noResults
          : ""}
      </VisuallyHidden>
      {query && allMatches.length === 0 && (
        <p class={styles.noResults} aria-hidden="true">
          {props.noResults}
        </p>
      )}
    </div>
  );
}
