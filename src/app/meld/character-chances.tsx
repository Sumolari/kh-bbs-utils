import { useTranslation } from "react-i18next";
import { VisuallyHidden } from "@/app/ui/visually-hidden";
import {
  ALL_CHARACTER_IDS,
  type CharacterId,
  type PercentageByCharacter,
} from "@/data/types";
import styles from "./character-chances.module.css";
import { CharacterPortrait } from "./character-portrait";
import { SymbolText } from "./pill";
import { ChanceBadge } from "./recipe-parts";

/** A dash for an empty cell; screen readers read the label. */
export function NotAvailable({ label }: { label: string }) {
  return <SymbolText symbol="—" label={label} />;
}

/**
 * With a character, only its percentage. Without one: one "Todos" pill when every character has the
 * same percentage; otherwise one pill for each character that can use the recipe. The percentage
 * shows only when it is not 100 %.
 */
export function CharacterChances({
  percentage,
  character,
}: {
  percentage: PercentageByCharacter;
  character: CharacterId | undefined;
}) {
  const { t } = useTranslation("ui");
  const { t: tCharacter } = useTranslation("character");

  if (character) {
    const chance = percentage[character];
    return chance === undefined ? (
      <NotAvailable label={t(($) => $.notAvailable)} />
    ) : (
      <ChanceBadge chance={chance} />
    );
  }

  const entries = ALL_CHARACTER_IDS.flatMap((id) => {
    const chance = percentage[id];
    return chance === undefined ? [] : [{ id, chance }];
  });
  const chanceText = (chance: number) =>
    chance === 100 ? null : ` ${t(($) => $.chance, { value: chance })}`;
  const isLow = (chance: number) => chance < 70 || undefined;

  const [first] = entries;
  if (
    first &&
    entries.length === ALL_CHARACTER_IDS.length &&
    entries.every((entry) => entry.chance === first.chance)
  ) {
    return (
      <span className={styles.characterPill} data-low={isLow(first.chance)}>
        <span aria-hidden="true">{t(($) => $.allCharacters)}</span>
        <VisuallyHidden>{t(($) => $.allCharactersLabel)}</VisuallyHidden>
        {chanceText(first.chance)}
      </span>
    );
  }
  return (
    <span className={styles.pillRow}>
      {entries.map(({ id, chance }) => (
        <span
          key={id}
          className={styles.characterPill}
          data-character={id}
          data-low={isLow(chance)}
        >
          <CharacterPortrait
            character={id}
            size={20}
            className={styles.pillPortrait}
          />
          {tCharacter(($) => $[id])}
          {chanceText(chance)}
        </span>
      ))}
    </span>
  );
}
