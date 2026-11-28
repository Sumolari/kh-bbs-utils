import { type KeyboardEvent, type Ref, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { cx } from "@/app/ui/class-names";
import shapes from "@/app/ui/shapes.module.css";
import { TextInput } from "@/app/ui/text-input";
import { VisuallyHidden } from "@/app/ui/visually-hidden";
import type { CommandCategory } from "@/data/types";
import { fuzzyFilter } from "@/meld/fuzzy";
import { CategoryIcon } from "./badges";
import styles from "./combobox.module.css";

export interface ComboboxOption<T extends string> {
  id: T;
  label: string;
  category?: CommandCategory;
}

const MAX_OPTIONS = 50;
// A list in columns has room for more options.
const MAX_COLUMN_OPTIONS = 200;

export function Combobox<T extends string>({
  label,
  placeholder,
  options,
  selected,
  onSelect,
  ref,
  columns = false,
  alphabetical = false,
}: {
  label: string;
  placeholder: string;
  options: readonly ComboboxOption<T>[];
  selected?: T;
  onSelect: (id: T) => void;
  ref?: Ref<HTMLInputElement>;
  // Show the options in several columns.
  columns?: boolean;
  // Sort the matches by name, not by how well they match.
  alphabetical?: boolean;
}) {
  const { t, i18n } = useTranslation("ui");
  const id = useId();
  // null: the user is not typing, so the input shows the selected option.
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(0);

  const ranked = fuzzyFilter(options, (option) => option.label, query ?? "");
  const allMatches = alphabetical
    ? [...ranked].sort((a, b) => a.label.localeCompare(b.label, i18n.language))
    : ranked;
  const matches = allMatches.slice(
    0,
    columns ? MAX_COLUMN_OPTIONS : MAX_OPTIONS,
  );
  const open = query !== null && matches.length > 0;
  const selectedLabel = options.find((option) => option.id === selected)?.label;
  const optionId = (index: number) => `${id}-option-${index}`;

  function moveTo(index: number) {
    const next = Math.max(0, Math.min(index, matches.length - 1));
    setActive(next);
    document
      .getElementById(optionId(next))
      ?.scrollIntoView({ block: "nearest" });
  }

  function choose(option: ComboboxOption<T>) {
    onSelect(option.id);
    setQuery(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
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

  const input = (
    <TextInput
      ref={ref}
      id={`${id}-input`}
      type="text"
      role="combobox"
      aria-expanded={open}
      aria-controls={`${id}-listbox`}
      aria-autocomplete="list"
      aria-activedescendant={open ? optionId(active) : undefined}
      autoComplete="off"
      placeholder={placeholder}
      value={query ?? selectedLabel ?? ""}
      onFocus={() => {
        setQuery("");
        setActive(0);
      }}
      onBlur={() => setQuery(null)}
      onChange={(event) => {
        setQuery(event.target.value);
        setActive(0);
      }}
      onKeyDown={onKeyDown}
    />
  );

  const listbox = (
    <div
      id={`${id}-listbox`}
      role="listbox"
      aria-label={label}
      className={cx(styles.listbox, columns && styles.listboxColumns)}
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
            className={cx(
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
            <span className={styles.optionLabel}>
              {option.category && <CategoryIcon category={option.category} />}
              {option.label}
            </span>
          </div>
        ))}
    </div>
  );

  return (
    <div className={styles.combobox}>
      <label className={styles.fieldLabel} htmlFor={`${id}-input`}>
        {label}
      </label>
      {input}
      {listbox}
      <VisuallyHidden aria-live="polite">
        {query
          ? allMatches.length
            ? t(($) => $.resultCount, { count: allMatches.length })
            : t(($) => $.noResults)
          : ""}
      </VisuallyHidden>
      {query && allMatches.length === 0 && (
        <p className={styles.noResults} aria-hidden="true">
          {t(($) => $.noResults)}
        </p>
      )}
    </div>
  );
}
