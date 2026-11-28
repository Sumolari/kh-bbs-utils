import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { APP_PAGES, openForCapture } from "./pages";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"];

for (const theme of ["dark", "light"] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });

    for (const appPage of APP_PAGES) {
      test(`${appPage.name} has no WCAG 2.2 AA violations`, async ({
        page,
      }) => {
        test.slow(
          appPage.name.startsWith("all-recipes"),
          "The recipe table has many thousands of elements, so axe needs more time.",
        );
        await openForCapture(page, appPage);
        const result = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .analyze();
        expect(result.violations.map((violation) => violation.id)).toEqual([]);
      });
    }
  });
}
