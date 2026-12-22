// The URL of a view: /<language>[/<character>][/<tab>][?low=1]. The build and the browser use it,
// so it has no imports: the browser bundle must not get the enums of src/data.

export const TABS = ["all", "inventory", "credits"] as const;
export type Tab = (typeof TABS)[number];

export interface NavState {
  lang: string;
  character: string | undefined;
  // undefined: no tab in the URL. Without a character that is the character screen; with one, "all".
  tab: Tab | undefined;
  low: boolean;
}

export function viewPath(character: string | undefined, tab: Tab | undefined) {
  return [character, tab]
    .filter((segment) => segment !== undefined)
    .map((segment) => `/${segment}`)
    .join("");
}

export function navHref({ lang, character, tab, low }: NavState) {
  return `/${lang}${viewPath(character, tab)}${low ? "?low=1" : ""}`;
}

/** The link of a character button. The link of the selected character clears it (R26). */
export function characterHref(state: NavState, character: string) {
  if (character !== state.character) return navHref({ ...state, character });
  // Without a character inventory cannot open, so the tool goes back to recipes.
  return navHref({
    ...state,
    character: undefined,
    tab: state.tab === "inventory" ? undefined : state.tab,
  });
}

/** The tab that the page shows for a URL tab. */
export function shownTab(state: Pick<NavState, "character" | "tab">): Tab {
  if (state.tab === "inventory" && !state.character) return "all";
  return state.tab ?? "all";
}
