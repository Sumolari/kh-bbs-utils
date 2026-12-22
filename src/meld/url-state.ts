import { ALL_CHARACTER_IDS, type CharacterId } from "@/data/types";
import { TABS, type Tab } from "@/lib/nav-url";

export interface MeldView {
  character: CharacterId | undefined;
  tab: Tab | undefined;
}

/** All the static pages of a language. Without a character there is no inventory, so that path does not exist. */
export const VIEWS: MeldView[] = [undefined, ...ALL_CHARACTER_IDS].flatMap(
  (character) =>
    [undefined, ...TABS]
      .filter((tab) => character !== undefined || tab !== "inventory")
      .map((tab) => ({ character, tab })),
);
