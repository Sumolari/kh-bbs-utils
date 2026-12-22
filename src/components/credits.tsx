import type { ComponentChildren } from "preact";
import { Muted } from "@/components/ui/muted";
import { Stack } from "@/components/ui/stack";
import { VisuallyHidden } from "@/components/ui/visually-hidden";
import { GAME_TESTS } from "@/data/game-tests";
import type { CharacterId, GameTest, GameTestFinding } from "@/data/types";
import type { Dictionary } from "@/i18n";
import type { PortraitImage } from "../lib/build-data";
import { format, type Names, NamesContext } from "../lib/names";
import { CharacterBadge } from "./character-buttons";
import styles from "./credits.module.css";
import { CommandLabel } from "./pill";
import { Operator } from "./recipe-parts";

// The "Agradecimientos" panel. It has no client directive: only the build renders it.

const REPOSITORY = "https://github.com/Sumolari/kh-bbs-utils";

// The dates on which the data was collected from each source.
const KHWORLD_DATE = "2026-10-19";
const KHWIKI_MELD_DATE = "2026-11-26";
const KHWIKI_LATER_DATE = "2026-11-27";

const PORTRAIT_SOURCES = [
  ["Aqua", "https://www.khwiki.com/File:Aqua_Sprite_KHBBS.png"],
  ["Terra", "https://www.khwiki.com/File:Terra_Sprite_KHBBS.png"],
  ["Ventus", "https://www.khwiki.com/File:Ventus_Sprite_KHBBS.png"],
] as const;

// The tests that confirmed the data, and the tests that corrected it.
const CORRECTED: ReadonlySet<GameTestFinding> = new Set([
  "typeCorrected",
  "ingredientsCorrected",
]);
const CONFIRMED_TESTS = GAME_TESTS.filter(
  (test) => !CORRECTED.has(test.finding),
);
const CORRECTED_TESTS = GAME_TESTS.filter((test) =>
  CORRECTED.has(test.finding),
);

/** A name that the page thanks, as a yellow highlight. */
function Thanked(props: { children: ComponentChildren }) {
  return <span class={styles.thanked}>{props.children}</span>;
}

/**
 * A link that opens in a new tab. `source`: the name of the source at the start, highlighted. The
 * underline is on each part, so the source name has its own underline color.
 */
function ExternalLink(props: {
  href: string;
  source?: string;
  newTab: string;
  children: ComponentChildren;
}) {
  return (
    <a class={styles.link} href={props.href} target="_blank" rel="noreferrer">
      {props.source && <Thanked>{props.source}</Thanked>}
      <span class={styles.linkText}>{props.children}</span>
      <VisuallyHidden> ({props.newTab})</VisuallyHidden>
    </a>
  );
}

function Section(props: { title: string; children: ComponentChildren }) {
  return (
    <section class={styles.section}>
      <h3 class={styles.heading}>{props.title}</h3>
      {props.children}
    </section>
  );
}

/** The data sources, the image sources, the in-game confirmations and the license. */
export function Credits(props: {
  names: Names;
  ui: Dictionary["ui"];
  portraits: Record<CharacterId, PortraitImage>;
}) {
  const { names, ui } = props;
  // The dates are calendar days: UTC keeps them on the same day in every time zone.
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(names.lang, {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(date));
  const collected = (date: string) => (
    <Muted> {format(ui.creditsCollected, { date: formatDate(date) })}</Muted>
  );
  const newTab = ui.opensInNewTab;

  function TestList(list: { title: string; tests: readonly GameTest[] }) {
    return (
      <>
        <h4 class={styles.subheading}>{list.title}</h4>
        <ul class={styles.testList}>
          {list.tests.map((test) => (
            <li
              key={`${test.result}-${test.ingredients.join("-")}`}
              class={styles.test}
            >
              <CharacterBadge
                character={test.character}
                name={names.characters[test.character]}
                portrait={props.portraits[test.character]}
              />
              <span class={styles.recipe}>
                <CommandLabel command={test.result} />
                <span class={styles.operator}>=</span>
                <CommandLabel command={test.ingredients[0]} />
                <Operator symbol="+" label={ui.formulaPlus} />
                <CommandLabel command={test.ingredients[1]} />
              </span>
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <NamesContext.Provider value={names}>
      <Stack>
        <p>{ui.creditsIntro}</p>

        <Section title={ui.creditsDataHeading}>
          <ul class={styles.list}>
            <li>
              <Thanked>Pazaak</Thanked> {ui.creditsSharedTables}
            </li>
            <li>
              <ExternalLink
                href="https://khworld.org/iceberg/?centro=bbscomandos"
                source="KHWorld"
                newTab={newTab}
              >
                : Lista de comandos de Birth by Sleep e ingredientes para
                conseguirlos
              </ExternalLink>
              . {ui.creditsKhworld}
              {collected(KHWORLD_DATE)}
            </li>
            <li>
              <ExternalLink
                href="https://www.khwiki.com/Command_Meld"
                source="Kingdom Hearts Wiki"
                newTab={newTab}
              >
                : Command Meld
              </ExternalLink>
              . {ui.creditsKhwikiMeld}
              {collected(KHWIKI_MELD_DATE)}
            </li>
            <li>
              <ExternalLink
                href="https://www.khwiki.com/Abilities_(KHBBS)"
                source="Kingdom Hearts Wiki"
                newTab={newTab}
              >
                : Abilities (KHBBS)
              </ExternalLink>
              . {ui.creditsKhwikiAbilities}
              {collected(KHWIKI_LATER_DATE)}
            </li>
          </ul>
        </Section>

        <Section title={ui.creditsImagesHeading}>
          <ul class={styles.list}>
            <li>
              {ui.creditsPortraitsFrom} <Thanked>khwiki</Thanked>
              {ui.creditsPortraitsCopyright}{" "}
              {PORTRAIT_SOURCES.map(([name, href], index) => (
                <span key={name}>
                  {index > 0 && ", "}
                  <ExternalLink href={href} newTab={newTab}>
                    {name}
                  </ExternalLink>
                </span>
              ))}
              .
              <Muted>
                {" "}
                {format(ui.creditsDownloaded, {
                  date: formatDate(KHWIKI_LATER_DATE),
                })}
              </Muted>
            </li>
            <li>{ui.creditsIcons}</li>
          </ul>
        </Section>

        <Section title={ui.creditsTestsHeading}>
          <p>
            {ui.creditsTestsMismatch} <Thanked>Jaeguer</Thanked>{" "}
            {ui.creditsTestedBy}
          </p>
          <TestList title={ui.creditsConfirmed} tests={CONFIRMED_TESTS} />
          <TestList title={ui.creditsCorrected} tests={CORRECTED_TESTS} />
          <Muted as="p">{ui.creditsUnconfirmed}</Muted>
        </Section>

        <Section title={ui.creditsLicenseHeading}>
          <p>{ui.creditsLicenseContent}</p>
          <p>
            {ui.creditsLicenseCode}{" "}
            <ExternalLink href={REPOSITORY} newTab={newTab}>
              {ui.creditsRepository}
            </ExternalLink>
            .
          </p>
          <Muted as="p">{ui.creditsThirdParty}</Muted>
        </Section>
      </Stack>
    </NamesContext.Provider>
  );
}
