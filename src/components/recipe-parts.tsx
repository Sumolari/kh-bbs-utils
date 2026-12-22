import { Button } from "@/components/ui/button";
import { Disclosure } from "@/components/ui/disclosure";
import { Muted } from "@/components/ui/muted";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import type {
  CharacterId,
  CommandId,
  PercentageByCharacter,
  SkillId,
  SkillIngredientId,
  SkillTypeId,
} from "@/data/types";
import { format, useNames } from "../lib/names";
import {
  AbilityInventory,
  CommandLabel,
  CrystalPill,
  SymbolText,
} from "./pill";
import { Portrait } from "./portrait";
import parts from "./recipe-parts.module.css";

/**
 * Without a character: one "Todos" pill when every character has the same percentage; otherwise one
 * pill for each character that can use the recipe. The percentage shows only when it is not 100 %.
 */
export function CharacterChances(props: { percentage: PercentageByCharacter }) {
  const names = useNames();
  const all = Object.keys(names.characters) as CharacterId[];
  const entries = () =>
    all.flatMap((id) => {
      const chance = props.percentage[id];
      return chance === undefined ? [] : [{ id, chance }];
    });
  const sameForAll = () => {
    const [first, ...rest] = entries();
    return first &&
      rest.length === all.length - 1 &&
      rest.every((entry) => entry.chance === first.chance)
      ? first.chance
      : undefined;
  };
  const chanceText = (chance: number) =>
    chance === 100 ? null : ` ${format(names.ui.chance, { value: chance })}`;
  const isLow = (chance: number) => (chance < 70 ? "" : undefined);

  const chance = sameForAll();
  if (chance === undefined) {
    return (
      <span class={parts.pillRow}>
        {entries().map((entry) => (
          <span
            key={entry.id}
            class={parts.characterPill}
            data-character={entry.id}
            data-low={isLow(entry.chance)}
          >
            <Portrait
              image={names.portraits[entry.id]}
              class={parts.pillPortrait}
            />
            {names.characters[entry.id]}
            {chanceText(entry.chance)}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span class={parts.characterPill} data-low={isLow(chance)}>
      <span aria-hidden="true">{names.ui.allCharacters}</span>
      <VisuallyHidden>{names.ui.allCharactersLabel}</VisuallyHidden>
      {chanceText(chance)}
    </span>
  );
}

export function ChanceBadge(props: { chance: number; lowLimit: number }) {
  const names = useNames();
  return (
    <span
      class={props.chance < props.lowLimit ? parts.chanceLow : parts.chance}
    >
      {format(names.ui.chance, { value: props.chance })}
    </span>
  );
}

/** inventory-dom.ts opens the meld dialog: data-meld is the recipe. */
export function MeldButton(props: { recipeId: string }) {
  const names = useNames();
  return (
    <Button tint="green" size="small" data-meld={props.recipeId}>
      {names.ui.meld}
    </Button>
  );
}

/** The skill of each crystal for a recipe, with the inventory controls of the crystals and abilities. */
export function CrystalSkills(props: {
  skillType: SkillTypeId | undefined;
  skills: readonly SkillId[] | undefined;
  crystalIds: readonly SkillIngredientId[];
}) {
  const names = useNames();
  const skills = props.skillType && props.skills;
  if (!skills) return <Muted as="p">{names.ui.noSkillShotlock}</Muted>;
  return (
    <Disclosure
      summary={
        <>
          {names.ui.skillsByCrystal} ·{" "}
          {format(names.ui.skillType, {
            type: (props.skillType ?? "").replace("type", ""),
          })}
        </>
      }
    >
      <dl class={parts.crystalList}>
        {props.crystalIds.map((crystal, index) => (
          <div key={crystal} class={parts.crystalRow}>
            <dt>
              <CrystalPill crystal={crystal} stepper />
            </dt>
            <dd>
              {/* Each skill is also an ability command with the same id. */}
              <AbilityInventory
                command={skills[index] as unknown as CommandId}
              />
            </dd>
          </div>
        ))}
      </dl>
    </Disclosure>
  );
}

// Screen readers read the word, sighted users see the symbol.
export function Operator(props: { symbol: string; label: string }) {
  return (
    <span class={parts.operator}>
      <SymbolText symbol={props.symbol} label={props.label} />
    </span>
  );
}

/** first + second → result, with the owned outline and without inventory controls. */
export function RecipeFormula(props: {
  ingredients: readonly [CommandId, CommandId];
  result: CommandId;
}) {
  const names = useNames();
  return (
    <span class={parts.formula}>
      <CommandLabel command={props.ingredients[0]} inventory stepper={false} />
      {/* An operator stays on the same line as the command after it. */}
      <span class={parts.formulaPart}>
        <Operator symbol="+" label={names.ui.formulaPlus ?? ""} />
        <CommandLabel
          command={props.ingredients[1]}
          inventory
          stepper={false}
        />
      </span>
      <span class={parts.formulaPart}>
        <Operator symbol="→" label={names.ui.formulaGives ?? ""} />
        <CommandLabel command={props.result} inventory stepper={false} />
      </span>
    </span>
  );
}

export function ConflictMark(props: { text: string }) {
  const names = useNames();
  return (
    <Disclosure
      tone="warning"
      summary={
        <>
          <span aria-hidden="true">⚠ </span>
          {names.ui.conflictSummary}
        </>
      }
    >
      <p class={parts.conflictText}>{props.text}</p>
    </Disclosure>
  );
}
