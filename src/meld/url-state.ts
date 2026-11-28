import { CharacterId } from "@/data/types";

export const TABS = ["all", "inventory", "credits"] as const;
export type Tab = (typeof TABS)[number];

export interface MeldUrlState {
  character: CharacterId | undefined;
  // undefined: no tab in the URL. Without a character that is the character screen; with one, "all".
  tab: Tab | undefined;
  showLow: boolean;
}

// A function patch gets the newest state, also when an earlier navigation is not done yet.
export type MeldUrlPatch =
  | Partial<MeldUrlState>
  | ((current: MeldUrlState) => Partial<MeldUrlState>);

function oneOf<T extends string>(
  values: readonly T[],
  value: string | null,
): T | undefined {
  return values.find((candidate) => candidate === value);
}

const CHARACTER_IDS = Object.values(CharacterId);

export function parseUrlState(params: URLSearchParams): MeldUrlState {
  return {
    character: oneOf(CHARACTER_IDS, params.get("character")),
    tab: oneOf(TABS, params.get("tab")),
    showLow: params.get("low") === "1",
  };
}

export function urlStateToSearch(state: MeldUrlState): string {
  const params = new URLSearchParams();
  if (state.character) params.set("character", state.character);
  if (state.tab) params.set("tab", state.tab);
  if (state.showLow) params.set("low", "1");
  const search = params.toString();
  return search ? `?${search}` : "";
}
