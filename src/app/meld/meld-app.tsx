"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import shapes from "@/app/ui/shapes.module.css";
import { type TabItem, TabPanel, Tabs } from "@/app/ui/tabs";
import { visuallyHidden } from "@/app/ui/visually-hidden";
import type { CharacterId } from "@/data/types";
import type { CharacterRecipe } from "@/meld/character-data";
import {
  type MeldUrlState,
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
  const state = parseUrlState(searchParams);
  // The navigation controls are links to these URLs.
  const hrefFor = (patch: Partial<MeldUrlState>) =>
    pathname + urlStateToSearch({ ...state, ...patch });
  return { state, hrefFor };
}

export function MeldApp() {
  const { t } = useTranslation("ui");
  const { state, hrefFor } = useUrlState();
  const [meldRecipe, setMeldRecipe] = useState<CharacterRecipe | null>(null);
  const id = useId();
  // The link of the selected character clears it. Without a character inventory cannot open,
  // so the tool goes back to recipes.
  const characterHref = (character: CharacterId) =>
    character === state.character
      ? hrefFor({
          character: undefined,
          tab: state.tab === "inventory" ? undefined : state.tab,
        })
      : hrefFor({ character });

  // Without a character inventory cannot open.
  const tab: Tab =
    state.tab === "inventory" && !state.character
      ? "all"
      : (state.tab ?? "all");
  const tabs: TabItem<Tab>[] = [
    { id: "all", label: t(($) => $.tabAll), href: hrefFor({ tab: "all" }) },
    {
      id: "inventory",
      label: t(($) => $.tabInventory),
      href: hrefFor({ tab: "inventory" }),
      // Without a character there is no inventory.
      disabledHint: state.character
        ? undefined
        : t(($) => $.inventoryNeedsCharacter),
    },
    {
      id: "credits",
      label: t(($) => $.tabCredits),
      href: hrefFor({ tab: "credits" }),
    },
  ];
  const allRecipes = (
    <AllRecipes
      showLow={state.showLow}
      showLowHref={hrefFor({ showLow: !state.showLow })}
    />
  );
  return (
    <MeldProvider
      character={state.character}
      showLow={state.showLow}
      requestMeld={setMeldRecipe}
    >
      <div className={styles.app}>
        <LinkImport />
        <header className={styles.header}>
          <h1 className={`${styles.title} ${shapes.slant}`}>
            {t(($) => $.appTitle)}
          </h1>
          <CharacterButtons
            selected={state.character}
            hrefFor={characterHref}
          />
        </header>
        <Legend inventory={state.character !== undefined} />
        <Tabs
          idPrefix={id}
          label={t(($) => $.tabsLabel)}
          tabs={tabs}
          selected={tab}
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
    </MeldProvider>
  );
}
