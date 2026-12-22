import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { ALL_CHARACTER_IDS, type CharacterId } from "@/data/types";
import type { Dictionary } from "@/i18n";
import type { Names, PortraitImage } from "../lib/names";
import { characterHref, type NavState } from "../lib/nav-url";
import styles from "./character-buttons.module.css";
import { Portrait } from "./portrait";

/**
 * The character radios at the top of the page. Each one is a link to the page of the character;
 * the link of the selected character clears it. navigation.ts adds the keyboard.
 */
export function CharacterButtons(props: {
  state: NavState;
  names: Names;
  ui: Dictionary["ui"];
  portraits: Record<CharacterId, PortraitImage>;
}) {
  const { state, names, ui } = props;
  return (
    <div
      role="radiogroup"
      aria-labelledby="character-label"
      aria-describedby={state.character ? "character-clear-hint" : undefined}
      class={styles.characterButtons}
    >
      {/* No visible title: the portraits and names are enough. Screen readers still read it. */}
      <VisuallyHidden id="character-label">{ui.character}</VisuallyHidden>
      {state.character && (
        <VisuallyHidden id="character-clear-hint">
          {ui.characterDeselectHint}
        </VisuallyHidden>
      )}
      {ALL_CHARACTER_IDS.map((id) => (
        // biome-ignore lint/a11y/useSemanticElements: an input cannot be a link, and the radio must work without JavaScript.
        <a
          key={id}
          id={`character-${id}`}
          href={characterHref(state, id)}
          role="radio"
          aria-checked={id === state.character ? "true" : "false"}
          tabindex={0}
          class={styles.segment}
          title={id === state.character ? ui.characterDeselectHint : undefined}
          data-character={id}
          data-nav="character"
          data-keep-focus=""
          data-astro-prefetch="false"
        >
          <span class={styles.face}>
            <Portrait
              image={props.portraits[id]}
              class={styles.characterPortrait}
            />
            {names.characters[id]}
          </span>
        </a>
      ))}
    </div>
  );
}

/** A small, static character button, to name a character in a text. */
export function CharacterBadge(props: {
  character: CharacterId;
  name: string;
  portrait: PortraitImage;
}) {
  return (
    <span
      class={styles.face}
      data-character={props.character}
      data-size="small"
    >
      <Portrait image={props.portrait} class={styles.characterPortrait} />
      {props.name}
    </span>
  );
}
