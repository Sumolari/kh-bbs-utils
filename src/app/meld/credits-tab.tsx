import type { PropsWithChildren } from "react";
import { useTranslation } from "react-i18next";
import { Muted } from "@/app/ui/muted";
import { Stack } from "@/app/ui/stack";
import { VisuallyHidden } from "@/app/ui/visually-hidden";
import { GAME_TESTS } from "@/data/game-tests";
import type { GameTest, GameTestFinding } from "@/data/types";
import { CharacterBadge } from "./character-buttons";
import { CommandLabel } from "./command-label";
import styles from "./credits-tab.module.css";
import { useNames } from "./meld-context";
import { Operator } from "./recipe-parts";

const REPOSITORY = "https://github.com/Sumolari/kh-bbs-utils";

// The dates on which the data was collected from each source.
const KHWORLD_DATE = "2026-10-19";
const KHWIKI_MELD_DATE = "2026-11-26";
const KHWIKI_LATER_DATE = "2026-11-27";

const PORTRAITS = [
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

/** The tested recipes: a small badge of the character who made the test, then the command pills. */
function TestList({
  title,
  tests,
}: {
  title: string;
  tests: readonly GameTest[];
}) {
  return (
    <>
      <h4 className={styles.subheading}>{title}</h4>
      <ul className={styles.testList}>
        {tests.map((test) => (
          <li
            key={`${test.result}-${test.ingredients.join("-")}`}
            className={styles.test}
          >
            <CharacterBadge character={test.character} />
            <span className={styles.recipe}>
              <CommandLabel command={test.result} inventory={false} />
              <span className={styles.operator}>=</span>
              <CommandLabel command={test.ingredients[0]} inventory={false} />
              <Operator symbol="+" word="plus" />
              <CommandLabel command={test.ingredients[1]} inventory={false} />
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * A link that opens in a new tab. `source`: the name of the source at the start, highlighted. The
 * underline is on each part, so the source name has its own underline color.
 */
function ExternalLink({
  href,
  source,
  children,
}: PropsWithChildren<{ href: string; source?: string }>) {
  const { t } = useTranslation("ui");
  return (
    <a className={styles.link} href={href} target="_blank" rel="noreferrer">
      {source && <Thanked>{source}</Thanked>}
      <span className={styles.linkText}>{children}</span>
      <VisuallyHidden> ({t(($) => $.opensInNewTab)})</VisuallyHidden>
    </a>
  );
}

/** A name that the page thanks, as a yellow highlight. */
function Thanked({ children }: PropsWithChildren) {
  return <span className={styles.thanked}>{children}</span>;
}

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <section className={styles.section}>
      <h3 className={styles.heading}>{title}</h3>
      {children}
    </section>
  );
}

/** The data sources, the image sources, the in-game confirmations and the license. */
export function CreditsTab() {
  const { t } = useTranslation("ui");
  const names = useNames();
  // The dates are calendar days: UTC keeps them on the same day in every time zone.
  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(names.lang, {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(date));
  const collected = (date: string) => (
    <Muted> {t(($) => $.creditsCollected, { date: formatDate(date) })}</Muted>
  );

  return (
    <Stack>
      <p>{t(($) => $.creditsIntro)}</p>

      <Section title={t(($) => $.creditsDataHeading)}>
        <ul className={styles.list}>
          <li>
            <Thanked>Pazaak</Thanked> {t(($) => $.creditsSharedTables)}
          </li>
          <li>
            <ExternalLink
              href="https://khworld.org/iceberg/?centro=bbscomandos"
              source="KHWorld"
            >
              : Lista de comandos de Birth by Sleep e ingredientes para
              conseguirlos
            </ExternalLink>
            . {t(($) => $.creditsKhworld)}
            {collected(KHWORLD_DATE)}
          </li>
          <li>
            <ExternalLink
              href="https://www.khwiki.com/Command_Meld"
              source="Kingdom Hearts Wiki"
            >
              : Command Meld
            </ExternalLink>
            . {t(($) => $.creditsKhwikiMeld)}
            {collected(KHWIKI_MELD_DATE)}
          </li>
          <li>
            <ExternalLink
              href="https://www.khwiki.com/Abilities_(KHBBS)"
              source="Kingdom Hearts Wiki"
            >
              : Abilities (KHBBS)
            </ExternalLink>
            . {t(($) => $.creditsKhwikiAbilities)}
            {collected(KHWIKI_LATER_DATE)}
          </li>
        </ul>
      </Section>

      <Section title={t(($) => $.creditsImagesHeading)}>
        <ul className={styles.list}>
          <li>
            {t(($) => $.creditsPortraitsFrom)} <Thanked>khwiki</Thanked>
            {t(($) => $.creditsPortraitsCopyright)}{" "}
            {PORTRAITS.map(([name, href], index) => (
              <span key={name}>
                {index > 0 && ", "}
                <ExternalLink href={href}>{name}</ExternalLink>
              </span>
            ))}
            .
            <Muted>
              {" "}
              {t(($) => $.creditsDownloaded, {
                date: formatDate(KHWIKI_LATER_DATE),
              })}
            </Muted>
          </li>
          <li>{t(($) => $.creditsIcons)}</li>
        </ul>
      </Section>

      <Section title={t(($) => $.creditsTestsHeading)}>
        <p>
          {t(($) => $.creditsTestsMismatch)} <Thanked>Jaeguer</Thanked>{" "}
          {t(($) => $.creditsTestedBy)}
        </p>
        <TestList
          title={t(($) => $.creditsConfirmed)}
          tests={CONFIRMED_TESTS}
        />
        <TestList
          title={t(($) => $.creditsCorrected)}
          tests={CORRECTED_TESTS}
        />
        <Muted as="p">{t(($) => $.creditsUnconfirmed)}</Muted>
      </Section>

      <Section title={t(($) => $.creditsLicenseHeading)}>
        <p>{t(($) => $.creditsLicenseContent)}</p>
        <p>
          {t(($) => $.creditsLicenseCode)}{" "}
          <ExternalLink href={REPOSITORY}>
            {t(($) => $.creditsRepository)}
          </ExternalLink>
          .
        </p>
        <Muted as="p">{t(($) => $.creditsThirdParty)}</Muted>
      </Section>
    </Stack>
  );
}
