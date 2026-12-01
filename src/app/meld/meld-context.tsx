import { createContext, type PropsWithChildren, use } from "react";
import { useDictionary } from "@/app/[lang]/i18n-provider";
import type {
  CharacterId,
  CommandCategory,
  CommandId,
  SkillId,
  SkillIngredientId,
} from "@/data/types";
import { getMeldData, type MeldData } from "@/meld/character-data";
import type { CharacterInventory } from "@/meld/inventory";
import { setInventory, useInventory } from "@/meld/inventory-store";
import type { Recipe } from "@/meld/recipes";

interface MeldContextValue {
  character: CharacterId;
  data: MeldData;
  inventory: CharacterInventory;
  updateInventory: (
    update: (inventory: CharacterInventory) => CharacterInventory,
  ) => void;
  requestMeld: (recipe: Recipe) => void;
}

const MeldContext = createContext<MeldContextValue | null>(null);

/**
 * Gives the meld context of the character, or null without a character. It is there also without
 * a character, so a character change does not replace the page and the focus stays.
 */
export function MeldProvider({
  character,
  showLow,
  requestMeld,
  children,
}: PropsWithChildren<{
  character: CharacterId | undefined;
  showLow: boolean;
  requestMeld: MeldContextValue["requestMeld"];
}>) {
  const inventories = useInventory();
  const value: MeldContextValue | null = character
    ? {
        character,
        data: getMeldData(character, showLow),
        inventory: inventories[character],
        updateInventory: (update) =>
          setInventory((all) => ({
            ...all,
            [character]: update(all[character]),
          })),
        requestMeld,
      }
    : null;

  return <MeldContext value={value}>{children}</MeldContext>;
}

/** The meld context, or null when no character is selected. */
export function useOptionalMeld() {
  return use(MeldContext);
}

export function useMeld() {
  const value = use(MeldContext);
  if (!value) throw new Error("useMeld must be used inside MeldProvider");
  return value;
}

export function useNames() {
  const { lang, commands, categories, skills, crystals } = useDictionary();
  return {
    lang,
    command: (id: CommandId) => commands[id],
    category: (id: CommandCategory) => categories[id],
    skill: (id: SkillId) => skills[id],
    crystal: (id: SkillIngredientId) => crystals[id],
  };
}
