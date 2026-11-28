import { useId } from "react";
import { useTranslation } from "react-i18next";
import { VisuallyHidden, visuallyHidden } from "@/app/ui/visually-hidden";
import { ALL_CHARACTER_IDS, type CharacterId } from "@/data/types";
import styles from "./character-buttons.module.css";
import { CharacterPortrait } from "./character-portrait";

/** The character radio buttons. With `onClear`, a click on the selected character clears it. */
export function CharacterButtons({
  selected,
  onSelect,
  onClear,
}: {
  selected?: CharacterId;
  onSelect: (character: CharacterId) => void;
  onClear?: () => void;
}) {
  const { t } = useTranslation("ui");
  const { t: tCharacter } = useTranslation("character");
  const id = useId();

  return (
    <fieldset
      aria-describedby={onClear ? `${id}-clear-hint` : undefined}
      className={styles.characterButtons}
    >
      {/* No visible title: the portraits and names are enough. Screen readers still read it. */}
      <legend className={visuallyHidden}>{t(($) => $.character)}</legend>
      {onClear && (
        <VisuallyHidden id={`${id}-clear-hint`}>
          {t(($) => $.characterDeselectHint)}
        </VisuallyHidden>
      )}
      {ALL_CHARACTER_IDS.map((character) => (
        <label
          key={character}
          className={styles.segment}
          data-character={character}
          title={
            onClear && selected === character
              ? t(($) => $.characterDeselectHint)
              : undefined
          }
        >
          <input
            type="radio"
            name={`${id}-character`}
            checked={selected === character}
            onChange={() => onSelect(character)}
            // A checked radio fires no change event, and Space on it fires no click: both clear the character here.
            onClick={() => selected === character && onClear?.()}
            onKeyDown={(event) => {
              if (event.key === " " && selected === character && onClear) {
                event.preventDefault();
                onClear();
              }
            }}
          />
          <span className={styles.face}>
            <CharacterPortrait
              character={character}
              className={styles.characterPortrait}
              size={32}
            />
            {tCharacter(($) => $[character])}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** A small, static character button, to name a character in a text. */
export function CharacterBadge({ character }: { character: CharacterId }) {
  const { t } = useTranslation("character");
  return (
    <span className={styles.face} data-character={character} data-size="small">
      <CharacterPortrait
        character={character}
        className={styles.characterPortrait}
        size={20}
      />
      {t(($) => $[character])}
    </span>
  );
}
