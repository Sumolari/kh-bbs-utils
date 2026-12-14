import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { CommandId } from "../src/data/types";
import { saveRecipesView } from "./helpers";
import { APP_PAGES, openForCapture } from "./pages";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

// Axe needs 10 s or more for the full table. These results give a few rows of each kind: each type
// of unconfirmed data (R21), ability cells, ingredient trees, and a recipe without a conflict.
const SAMPLE_RESULTS = [
  CommandId.venganza,
  CommandId.triplePiroPlusPlus,
  CommandId.biodescarga,
  CommandId.lluviaMeteorica,
  CommandId.cuartelillo,
  CommandId.zantetsuken,
];

for (const theme of ["dark", "light"] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });

    for (const appPage of APP_PAGES) {
      test(`${appPage.name} has no WCAG 2.2 AA violations`, async ({
        page,
      }) => {
        // This page has its own ability filter; the sample results could leave no rows.
        if (appPage.name !== "all-recipes-filtered") {
          await saveRecipesView(page, {
            none: { results: SAMPLE_RESULTS },
            terra: { results: SAMPLE_RESULTS },
          });
        }
        await openForCapture(page, appPage);
        const result = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .analyze();
        expect(result.violations.map((violation) => violation.id)).toEqual([]);
      });
    }
  });
}
