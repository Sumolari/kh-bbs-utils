import { createContext, type PropsWithChildren, use } from "react";
import { useDictionary } from "@/app/[lang]/i18n-provider";
import type {
  CharacterId,
  CommandCategory,
  CommandId,
  SkillId,
  SkillIngredientId,
} from "@/data/types";
import type { CharacterRecipe, MeldData } from "@/meld/character-data";
import type { CharacterInventory } from "@/meld/inventory";
import { setInventory, useInventory } from "@/meld/inventory-store";

interface MeldContextValue {
  character: CharacterId;
  data: MeldData;
  inventory: CharacterInventory;
  updateInventory: (
    update: (inventory: CharacterInventory) => CharacterInventory,
  ) => void;
  requestMeld: (recipe: CharacterRecipe) => void;
}

const MeldContext = createContext<MeldContextValue | null>(null);

export function MeldProvider({
  character,
  data,
  requestMeld,
  children,
}: PropsWithChildren<
  Pick<MeldContextValue, "character" | "data" | "requestMeld">
>) {
  const inventory = useInventory()[character];
  const updateInventory: MeldContextValue["updateInventory"] = (update) =>
    setInventory((all) => ({ ...all, [character]: update(all[character]) }));

  return (
    <MeldContext
      value={{ character, data, inventory, updateInventory, requestMeld }}
    >
      {children}
    </MeldContext>
  );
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
