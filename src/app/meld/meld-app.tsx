"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import shapes from "@/app/ui/shapes.module.css";
import { type TabItem, TabPanel, Tabs } from "@/app/ui/tabs";
import { visuallyHidden } from "@/app/ui/visually-hidden";
import type { CharacterId } from "@/data/types";
import { type CharacterRecipe, getMeldData } from "@/meld/character-data";
import {
  type MeldUrlPatch,
  parseUrlState,
  type Tab,
  urlStateToSearch,
} from "@/meld/url-state";
import { AllRecipes } from "./all-recipes";
import { CharacterButtons } from "./character-buttons";
import { CreditsTab } from "./credits-tab";
import { InventoryTab } from "./inventory-tab";
import { Legend } from "./legend";
import { LinkImport } from "./link-import";
import styles from "./meld-app.module.css";
import { MeldProvider } from "./meld-context";
import { MeldDialog } from "./meld-dialog";

function useUrlState() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const state = parseUrlState(new URLSearchParams(searchParams.toString()));

  // pushState changes the URL without a server request. It changes window.location at once, but
  // useSearchParams only in a later render, so two fast changes build on window.location.
  const navigate = (patch: MeldUrlPatch) => {
    const base = parseUrlState(new URLSearchParams(window.location.search));
    const next = {
      ...base,
      ...(typeof patch === "function" ? patch(base) : patch),
    };
    window.history.pushState(null, "", pathname + urlStateToSearch(next));
  };
  return { state, navigate };
}

// Next.js keeps the previous page hidden in the document, so ids, radio names and queries must be local to this page.
const FOCUS_SELECTORS = {
  selectedCharacter: "[data-character] input:checked",
  firstCharacter: "[data-character] input",
} as const;
type FocusTarget = keyof typeof FOCUS_SELECTORS;

export function MeldApp() {
  const { t } = useTranslation("ui");
  const { state, navigate } = useUrlState();
  const [meldRecipe, setMeldRecipe] = useState<CharacterRecipe | null>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const [pendingFocus, setPendingFocus] = useState<{
    target: FocusTarget;
    character: CharacterId | undefined;
  } | null>(null);
  const changeCharacter =
    (target: FocusTarget) => (character: CharacterId | undefined) => {
      setPendingFocus({ target, character });
      // Without a character "Inventario" cannot open, so the tool goes back to "Recetas".
      navigate((current) => ({
        character,
        tab:
          !character && current.tab === "inventory" ? undefined : current.tab,
      }));
    };

  // A character change can replace the focused control. The URL updates later, so wait for the new character.
  useEffect(() => {
    if (!pendingFocus || pendingFocus.character !== state.character) return;
    const target = appRef.current?.querySelector<HTMLElement>(
      FOCUS_SELECTORS[pendingFocus.target],
    );
    if (target) {
      target.focus();
      setPendingFocus(null);
    }
  }, [pendingFocus, state.character]);

  // Without a character, "Inventario" cannot open.
  const tab: Tab =
    state.tab === "inventory" && !state.character
      ? "all"
      : (state.tab ?? "all");
  const tabs: TabItem<Tab>[] = [
    { id: "all", label: t(($) => $.tabAll) },
    {
      id: "inventory",
      label: t(($) => $.tabInventory),
      // Without a character there is no inventory.
      disabledHint: state.character
        ? undefined
        : t(($) => $.inventoryNeedsCharacter),
    },
    { id: "credits", label: t(($) => $.tabCredits) },
  ];
  const allRecipes = (
    <AllRecipes
      showLow={state.showLow}
      onShowLowChange={(showLow) => navigate({ showLow })}
    />
  );
  const page = (
    <div ref={appRef} className={styles.app}>
      <LinkImport />
      <header className={styles.header}>
        <h1 className={`${styles.title} ${shapes.slant}`}>
          {t(($) => $.appTitle)}
        </h1>
        <CharacterButtons
          selected={state.character}
          onSelect={changeCharacter("selectedCharacter")}
          onClear={
            state.character
              ? () => changeCharacter("firstCharacter")(undefined)
              : undefined
          }
        />
      </header>
      <Legend inventory={state.character !== undefined} />
      <Tabs
        idPrefix={id}
        label={t(($) => $.tabsLabel)}
        tabs={tabs}
        selected={tab}
        onSelect={(tab) => navigate({ tab })}
      />
      <TabPanel idPrefix={id} tab={tab}>
        <h2 className={visuallyHidden}>
          {tabs.find((item) => item.id === tab)?.label}
        </h2>
        {tab === "inventory" && <InventoryTab />}
        {tab === "all" && allRecipes}
        {tab === "credits" && <CreditsTab />}
      </TabPanel>
      {state.character && (
        <MeldDialog recipe={meldRecipe} onClose={() => setMeldRecipe(null)} />
      )}
    </div>
  );

  if (!state.character) return page;
  return (
    <MeldProvider
      character={state.character}
      data={getMeldData(state.character, state.showLow)}
      requestMeld={setMeldRecipe}
    >
      {page}
    </MeldProvider>
  );
}
