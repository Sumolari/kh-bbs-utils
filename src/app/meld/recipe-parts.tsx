import { useTranslation } from "react-i18next";
import { Button } from "@/app/ui/button";
import { Disclosure } from "@/app/ui/disclosure";
import { Muted } from "@/app/ui/muted";
import {
  ALL_CHARACTER_IDS,
  ALL_SKILL_INGREDIENT_IDS,
  type PercentageByCharacter,
  type SkillTypeId,
} from "@/data/types";
import { abilityCommand } from "@/meld/abilities";
import {
  type CharacterRecipe,
  LOW_PERCENTAGE_LIMIT,
} from "@/meld/character-data";
import { conflictFor, type Recipe } from "@/meld/recipes";
import { skillFor } from "@/meld/skills";
import {
  AbilityInventory,
  CommandLabel,
  CrystalInventoryPill,
} from "./command-label";
import { useMeld, useNames } from "./meld-context";
import { SymbolText } from "./pill";
import styles from "./recipe-parts.module.css";

export function ChanceBadge({ chance }: { chance: number }) {
  const { t } = useTranslation("ui");
  return (
    <span
      className={
        chance < LOW_PERCENTAGE_LIMIT ? styles.chanceLow : styles.chance
      }
    >
      {t(($) => $.chance, { value: chance })}
    </span>
  );
}

export function typeNumber(skillType: SkillTypeId) {
  return skillType.replace("type", "");
}

export function CrystalSkills({
  skillType,
}: {
  skillType: SkillTypeId | undefined;
}) {
  const { t } = useTranslation("ui");
  if (!skillType) {
    return <Muted as="p">{t(($) => $.noSkillShotlock)}</Muted>;
  }
  return (
    <Disclosure
      summary={
        <>
          {t(($) => $.skillsByCrystal)} ·{" "}
          {t(($) => $.skillType, { type: typeNumber(skillType) })}
        </>
      }
    >
      <dl className={styles.crystalList}>
        {ALL_SKILL_INGREDIENT_IDS.map((crystal) => (
          <div key={crystal} className={styles.crystalRow}>
            <dt>
              <CrystalInventoryPill crystal={crystal} />
            </dt>
            <dd>
              <AbilityInventory
                command={abilityCommand(skillFor(skillType, crystal))}
              />
            </dd>
          </div>
        ))}
      </dl>
    </Disclosure>
  );
}

function usePercentageText() {
  const { t } = useTranslation("character");
  return (percentage: PercentageByCharacter) =>
    ALL_CHARACTER_IDS.filter((character) => character in percentage)
      .map((character) => `${t(($) => $[character])} ${percentage[character]}%`)
      .join(", ");
}

export function ConflictMark({ recipe }: { recipe: Recipe }) {
  const { t } = useTranslation("ui");
  const names = useNames();
  const percentageText = usePercentageText();
  const conflict = conflictFor(recipe);
  if (!conflict) return null;

  const { detail } = conflict;
  let text: string;
  switch (detail.kind) {
    case "type": {
      // Abilities, not type numbers: the type is an internal value that players do not see.
      const abilities = ALL_SKILL_INGREDIENT_IDS.filter(
        (crystal) =>
          skillFor(detail.khworld, crystal) !==
          skillFor(detail.khwiki, crystal),
      )
        .map(
          (crystal) =>
            `${names.crystal(crystal)} → ${names.skill(skillFor(detail.khworld, crystal))}`,
        )
        .join(", ");
      text = `${t(($) => $.conflictType, { abilities })} ${t(($) => $.conflictUsesKhwiki)}`;
      break;
    }
    case "percentage":
    case "characters": {
      const values = {
        khworld: percentageText(detail.khworld),
        khwiki: percentageText(detail.khwiki),
      };
      const message =
        detail.kind === "percentage"
          ? t(($) => $.conflictPercentage, values)
          : t(($) => $.conflictCharacters, values);
      text = `${message} ${t(($) => $.conflictUsesKhwiki)}`;
      break;
    }
    case "ingredients":
      text = t(($) => $.conflictIngredients, {
        khwiki: detail.khwiki.map(names.command).join(" + "),
      });
      break;
    case "singleSource":
      text = t(($) => $.conflictSingleSource);
      break;
  }

  return (
    <Disclosure
      tone="warning"
      summary={
        <>
          <span aria-hidden>⚠ </span>
          {t(($) => $.conflictSummary)}
        </>
      }
    >
      <p className={styles.conflictText}>{text}</p>
    </Disclosure>
  );
}

export function JustMeldedButton({ recipe }: { recipe: CharacterRecipe }) {
  const { t } = useTranslation("ui");
  const { requestMeld } = useMeld();
  return (
    <Button tint="green" size="small" onClick={() => requestMeld(recipe)}>
      {t(($) => $.justMelded)}
    </Button>
  );
}

export function RecipeFormula({
  recipe,
  stepper = true,
}: {
  recipe: CharacterRecipe;
  stepper?: boolean;
}) {
  const [first, second] = recipe.ingredients;
  return (
    <span className={styles.formula}>
      <CommandLabel command={first} stepper={stepper} />
      {/* An operator stays on the same line as the command after it. */}
      <span className={styles.formulaPart}>
        <Operator symbol="+" word="plus" />
        <CommandLabel command={second} stepper={stepper} />
      </span>
      <span className={styles.formulaPart}>
        <Operator symbol="→" word="gives" />
        <CommandLabel command={recipe.result} stepper={stepper} />
      </span>
    </span>
  );
}

// Screen readers read the word, sighted users see the symbol.
export function Operator({
  symbol,
  word,
}: {
  symbol: string;
  word: "plus" | "gives";
}) {
  const { t } = useTranslation("ui");
  return (
    <span className={styles.operator}>
      <SymbolText
        symbol={symbol}
        label={
          word === "plus" ? t(($) => $.formulaPlus) : t(($) => $.formulaGives)
        }
      />
    </span>
  );
}
