import { type KeyboardEvent, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import { QueryLink, useHydrated } from "@/app/ui/query-link";
import { VisuallyHidden, visuallyHidden } from "@/app/ui/visually-hidden";
import { ALL_CHARACTER_IDS, type CharacterId } from "@/data/types";
import styles from "./character-buttons.module.css";
import { CharacterPortrait } from "./character-portrait";

/**
 * The character radio buttons, made of links. The link of the selected
 * character clears it. The arrow keys move to the next character and
 * select it. Until hydration, Tab reaches each character.
 */
export function CharacterButtons({
  selected,
  hrefFor,
}: {
  selected?: CharacterId;
  hrefFor: (character: CharacterId) => string;
}) {
  const { t } = useTranslation("ui");
  const { t: tCharacter } = useTranslation("character");
  const id = useId();
  const hydrated = useHydrated();
  const links = useRef(new Map<CharacterId, HTMLAnchorElement>());
  const focusable = selected ?? ALL_CHARACTER_IDS[0];

  function onKeyDown(
    event: KeyboardEvent<HTMLAnchorElement>,
    character: CharacterId,
  ) {
    const step = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const count = ALL_CHARACTER_IDS.length;
    const index = ALL_CHARACTER_IDS.indexOf(character);
    const next = links.current.get(
      ALL_CHARACTER_IDS[(index + step + count) % count],
    );
    next?.focus();
    next?.click();
  }

  return (
    <div
      role="radiogroup"
      aria-labelledby={`${id}-label`}
      aria-describedby={selected ? `${id}-clear-hint` : undefined}
      className={styles.characterButtons}
    >
      {/* No visible title: the portraits and names are enough. Screen readers still read it. */}
      <span id={`${id}-label`} className={visuallyHidden}>
        {t(($) => $.character)}
      </span>
      {selected && (
        <VisuallyHidden id={`${id}-clear-hint`}>
          {t(($) => $.characterDeselectHint)}
        </VisuallyHidden>
      )}
      {ALL_CHARACTER_IDS.map((character) => (
        <QueryLink
          key={character}
          ref={(link) => {
            if (link) links.current.set(character, link);
            return () => {
              links.current.delete(character);
            };
          }}
          href={hrefFor(character)}
          role="radio"
          aria-checked={selected === character}
          tabIndex={!hydrated || character === focusable ? 0 : -1}
          className={styles.segment}
          data-character={character}
          title={
            selected === character
              ? t(($) => $.characterDeselectHint)
              : undefined
          }
          onKeyDown={(event) => onKeyDown(event, character)}
        >
          <span className={styles.face}>
            <CharacterPortrait
              character={character}
              className={styles.characterPortrait}
              size={32}
            />
            {tCharacter(($) => $[character])}
          </span>
        </QueryLink>
      ))}
    </div>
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
