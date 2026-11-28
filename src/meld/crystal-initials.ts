import { SKILL_INGREDIENT_NAMES } from "@/data/crystal-skills";
import { ALL_SKILL_INGREDIENT_IDS, type SkillIngredientId } from "@/data/types";
import type { Language } from "@/i18n";

// The word that tells the crystals apart: "Cristal de fuerza" -> "fuerza", "Pulsing Crystal" -> "Pulsing".
const GENERIC_WORDS = new Set(["cristal", "crystal", "de"]);

function keyWord(name: string) {
  return (
    name.split(" ").find((word) => !GENERIC_WORDS.has(word.toLowerCase())) ??
    name
  );
}

/** One letter for each crystal, or more letters when two crystals start with the same letters. */
export function crystalInitials(
  lang: Language,
): Record<SkillIngredientId, string> {
  const words = ALL_SKILL_INGREDIENT_IDS.map((id) => ({
    id,
    word: keyWord(SKILL_INGREDIENT_NAMES[id][lang]),
  }));
  const result = {} as Record<SkillIngredientId, string>;
  for (const { id, word } of words) {
    let length = 1;
    const clashes = (n: number) =>
      words.some(
        (other) =>
          other.id !== id &&
          other.word.slice(0, n).toLowerCase() ===
            word.slice(0, n).toLowerCase(),
      );
    while (length < word.length && clashes(length)) length += 1;
    const initials = word.slice(0, length);
    result[id] = initials[0].toUpperCase() + initials.slice(1).toLowerCase();
  }
  return result;
}
