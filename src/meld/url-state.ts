import { CharacterId } from "@/data/types";

export const TABS = ["all", "inventory", "credits"] as const;
export type Tab = (typeof TABS)[number];

/** The URL is /<language>[/<character>][/<tab>][?low=1]. */
export interface MeldUrlState {
  character: CharacterId | undefined;
  // undefined: no tab in the URL. Without a character that is the character screen; with one, "all".
  tab: Tab | undefined;
  showLow: boolean;
}

export type MeldView = Pick<MeldUrlState, "character" | "tab">;

function oneOf<T extends string>(
  values: readonly T[],
  value: string | null | undefined,
): T | undefined {
  return values.find((candidate) => candidate === value);
}

const CHARACTER_IDS = Object.values(CharacterId);

// Without a character there is no inventory, so that path does not exist.
export const VIEWS: MeldView[] = [undefined, ...CHARACTER_IDS].flatMap(
  (character) =>
    [undefined, ...TABS]
      .filter((tab) => character !== undefined || tab !== "inventory")
      .map((tab) => ({ character, tab })),
);

export function viewSegments({ character, tab }: MeldView): string[] {
  return [character, tab].filter((segment) => segment !== undefined);
}

/** The view of the path segments after the language, or undefined when no view has them. */
export function parseViewSegments(segments: string[]): MeldView | undefined {
  const key = segments.join("/");
  return VIEWS.find((view) => viewSegments(view).join("/") === key);
}

/** The state of a path such as /es/terra/inventory and its query. */
export function parseUrlState(
  pathname: string,
  params: URLSearchParams,
): MeldUrlState {
  const [, , ...segments] = pathname.split("/");
  const view = parseViewSegments(segments.filter(Boolean)) ?? {
    character: undefined,
    tab: undefined,
  };
  return { ...view, showLow: params.get("low") === "1" };
}

export function urlFor(language: string, state: MeldUrlState): string {
  const path = [language, ...viewSegments(state)].join("/");
  return `/${path}${state.showLow ? "?low=1" : ""}`;
}

/**
 * The new URL of an old link with the view in the query, such as /es?character=terra&tab=inventory,
 * or undefined when the URL is not an old link.
 */
export function urlForLegacyQuery(
  pathname: string,
  params: URLSearchParams,
): string | undefined {
  const [, language, ...segments] = pathname.split("/");
  if (!language || segments.some(Boolean)) return undefined;
  if (!params.has("character") && !params.has("tab")) return undefined;

  const character = oneOf(CHARACTER_IDS, params.get("character"));
  const tab = oneOf(TABS, params.get("tab"));
  return urlFor(language, {
    character,
    tab: tab === "inventory" && !character ? undefined : tab,
    showLow: params.get("low") === "1",
  });
}
