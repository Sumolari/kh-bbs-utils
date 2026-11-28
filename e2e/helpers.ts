import type { Page } from "@playwright/test";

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
