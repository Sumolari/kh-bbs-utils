import { useEffect, useLayoutEffect, useMemo, useState } from "preact/hooks";
import { Checkbox, CheckboxLink } from "@/components/ui/checkbox";
import { LinkButton } from "@/components/ui/link-button";
import { Muted } from "@/components/ui/muted";
import type { CommandCategory } from "@/data/types";
import { format } from "../lib/names";
import {
  DEFAULT_VIEW,
  type FilterColumn,
  loadSavedView,
  optionLabel,
  updateView,
  view,
} from "./filter-state";
import { type CharacterInventory, getInventory, subscribe } from "./inventory";
import {
  isLow,
  lowUrl,
  pageCharacter,
  setLow,
  subscribeLow,
} from "./page-state";
import { Pill, PillButton, PillName } from "./pill";
import { applyRows, visibleRows } from "./recipe-table-dom";
import styles from "./toolbar.module.css";

interface ToolbarText {
  onlyUnconfirmed: string;
  recipeCount: string;
  clearFilters: string;
  removeFilterItem: string;
  columns: Record<FilterColumn, string>;
  // Only with a character.
  showLow?: string;
  availableFirst?: string;
}

/** The island above the table: the options, the count, and the applied filters. It applies the view to the rows. */
export default function Toolbar(props: { text: ToolbarText; total: number }) {
  const withCharacter = () => props.text.showLow !== undefined;
  const [inventory, setInventory] = useState<CharacterInventory>();
  const [low, setLowState] = useState(false);
  // The rows exist only in the browser, after hydration.
  const [hydrated, setHydrated] = useState(false);

  // The static HTML has the default view, no inventory and no ?low=1, so these come after hydration.
  useEffect(() => {
    setHydrated(true);
    loadSavedView();
    const character = pageCharacter();
    if (!character) return;
    setInventory(getInventory(character));
    setLowState(isLow());
    const stopInventory = subscribe((next, _, changed) => {
      if (changed === character) setInventory(next);
    });
    const stopLow = subscribeLow(setLowState);
    return () => {
      stopInventory();
      stopLow();
    };
  }, []);

  // With a character there is no success column, so its sort does not apply.
  const effectiveView = () => {
    const current = view();
    return withCharacter() && current.sort.key === "chance"
      ? { ...current, sort: DEFAULT_VIEW.sort }
      : current;
  };
  // The inventory changes the rows only with "availableFirst".
  const shown = effectiveView();
  const owned = shown.availableFirst ? inventory : undefined;
  const rows = useMemo(
    () => (hydrated ? visibleRows(shown, owned) : undefined),
    [hydrated, shown, owned],
  );
  // Before the browser paints, so the old order never shows.
  useLayoutEffect(() => {
    if (rows) applyRows(shown, rows);
  }, [rows, shown]);
  const count = () => rows?.length ?? props.total;

  const activeFilters = () => {
    const current = view();
    return (["results", "ingredients", "abilities"] as const).flatMap(
      (column) =>
        current[column].flatMap((id) => {
          const option = hydrated ? optionLabel(column, id) : undefined;
          return option
            ? [
                {
                  key: `${column}-${id}`,
                  name: option.label,
                  category: option.category as CommandCategory,
                  column: props.text.columns[column],
                  remove: () =>
                    updateView({
                      [column]: current[column].filter((x) => x !== id),
                    }),
                },
              ]
            : [];
        }),
    );
  };

  const clearAll = () =>
    updateView({
      results: [],
      ingredients: [],
      abilities: [],
      onlyUnconfirmed: false,
    });

  return (
    <>
      <div class={styles.tableToolbar}>
        <Checkbox
          checked={view().onlyUnconfirmed}
          onChange={(event) =>
            updateView({
              onlyUnconfirmed: event.currentTarget.checked,
            })
          }
        >
          {props.text.onlyUnconfirmed}
        </Checkbox>
        {props.text.showLow !== undefined && (
          // R11: a link to the page with the other value, so it works without JavaScript.
          <CheckboxLink
            href={hydrated ? lowUrl(!low) : "?low=1"}
            checked={low}
            onClick={(event) => {
              event.preventDefault();
              setLow(!low);
            }}
          >
            {props.text.showLow}
          </CheckboxLink>
        )}
        {props.text.availableFirst !== undefined && (
          <Checkbox
            checked={view().availableFirst}
            onChange={(event) =>
              updateView({
                availableFirst: event.currentTarget.checked,
              })
            }
          >
            {props.text.availableFirst}
          </Checkbox>
        )}
        <Muted as="output" aria-live="polite">
          {format(props.text.recipeCount, { count: count() })}
        </Muted>
        {(activeFilters().length > 0 || view().onlyUnconfirmed) && (
          <LinkButton onClick={clearAll}>{props.text.clearFilters}</LinkButton>
        )}
      </div>
      {activeFilters().length > 0 && (
        <ul class={styles.chips}>
          {activeFilters().map((filter) => (
            <li key={filter.key}>
              <Pill
                category={filter.category}
                tint="other"
                trailing={
                  <PillButton
                    aria-label={format(props.text.removeFilterItem, {
                      name: filter.name,
                    })}
                    onClick={() => filter.remove()}
                  >
                    ×
                  </PillButton>
                }
              >
                <PillName>
                  <span class={styles.chipColumn}>{filter.column}:</span>{" "}
                  {filter.name}
                </PillName>
              </Pill>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
