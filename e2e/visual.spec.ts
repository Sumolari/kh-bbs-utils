import { expect, test } from "@playwright/test";
import { APP_PAGES, openForCapture } from "./pages";

for (const theme of ["dark", "light"] as const) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });

    for (const appPage of APP_PAGES) {
      test(appPage.name, async ({ page }) => {
        await openForCapture(page, appPage);
        await expect(page).toHaveScreenshot(`${appPage.name}-${theme}.png`, {
          fullPage: appPage.fullPage,
        });
      });
    }
  });
}
