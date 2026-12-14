import type { Page } from "@playwright/test";
import {
  type RecipesScope,
  type RecipesView,
  VIEW_STORAGE_KEY,
} from "../src/meld/view-state";

// The full "Recetas" table has up to 17,000 elements, and each change renders it again: a test that
// does not need all recipes saves a filter (R35) before the page loads. The server cannot read the
// saved view, so the HTML still has the full table; it becomes small after hydration. The view is
// saved only once, so a reload keeps the changes of the test.
export async function saveRecipesView(
  page: Page,
  views: Partial<Record<RecipesScope, Partial<RecipesView>>>,
) {
  await page.addInitScript(
    ([key, value]) => {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
    },
    [VIEW_STORAGE_KEY, JSON.stringify({ recipes: views })] as const,
  );
}

// After hydration, only the selected tab is in the Tab order (src/app/ui/tabs.tsx). The saved view
// and the saved inventory show in the same render, so a click after this acts on the final page.
export async function waitForHydration(page: Page) {
  await page
    .locator('[role="tab"][tabindex="-1"]')
    .first()
    .waitFor({ state: "attached" });
}

// Images below the visible area are lazy: they load only when the user scrolls to them.
export async function waitForImages(page: Page) {
  await page.waitForFunction(() =>
    [...document.images]
      .filter((image) => {
        const box = image.getBoundingClientRect();
        return box.bottom > 0 && box.top < window.innerHeight;
      })
      .every((image) => image.complete && image.naturalWidth > 0),
  );
}

export function describeFocus(page: Page) {
  return page.evaluate(() => {
    const element = document.activeElement;
    if (!element) return "";
    const label =
      element.closest("label")?.textContent ?? element.textContent ?? "";
    return `${element.tagName.toLowerCase()}:${element.getAttribute("role") ?? ""}:${label.trim()}`;
  });
}
