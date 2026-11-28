import { createContext, type PropsWithChildren, use } from "react";
import { useTranslation } from "react-i18next";
import { COMMAND_NAMES } from "@/data/command-names";
import { SKILL_INGREDIENT_NAMES, SKILLS } from "@/data/crystal-skills";
import type {
  CharacterId,
  CommandId,
  SkillId,
  SkillIngredientId,
} from "@/data/types";
import { isLanguage, type Language } from "@/i18n";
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
  const { i18n } = useTranslation();
  const lang: Language = isLanguage(i18n.language) ? i18n.language : "es";
  return {
    lang,
    command: (id: CommandId) => COMMAND_NAMES[id][lang],
    skill: (id: SkillId) => SKILLS[id][lang],
    crystal: (id: SkillIngredientId) => SKILL_INGREDIENT_NAMES[id][lang],
  };
}
