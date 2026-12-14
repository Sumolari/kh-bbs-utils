import { expect, type Page, test } from "@playwright/test";
import { waitForHydration } from "./helpers";

const unconfirmed = (page: Page) =>
  page.getByRole("checkbox", { name: "Solo datos sin confirmar" });

test("the Recetas filters, options and sort stay after a reload", async ({
  page,
}) => {
  await page.goto("/es?tab=all");
  await waitForHydration(page);
  await page.getByRole("button", { name: /^Filtrar Resultado/ }).click();
  await page
    .getByRole("searchbox", { name: "Buscar en Resultado" })
    .fill("zntsk");
  await page.getByRole("checkbox", { name: "Zantetsuken" }).check();
  await page.keyboard.press("Escape");
  await unconfirmed(page).check();
  await page.getByRole("button", { name: "Ingredientes", exact: true }).click();
  await page.getByRole("button", { name: "Ingredientes", exact: true }).click();

  await page.reload();
  await waitForHydration(page);

  await expect(
    page.getByRole("button", { name: "Quitar Zantetsuken del filtro" }),
  ).toBeVisible();
  await expect(unconfirmed(page)).toBeChecked();
  await expect(page.locator("th[aria-sort]")).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  await expect(page.locator("th[aria-sort]")).toContainText("Ingredientes");
});

test("each character has its own Recetas view", async ({ page }) => {
  await page.goto("/es?character=terra&tab=all");
  await waitForHydration(page);
  await unconfirmed(page).check();
  await page
    .getByRole("checkbox", {
      name: "Mostrar primero lo disponible en el inventario",
    })
    .check();

  await page.goto("/es?character=aqua&tab=all");
  await waitForHydration(page);
  await expect(unconfirmed(page)).not.toBeChecked();
  await page.goto("/es?tab=all");
  await waitForHydration(page);
  await expect(unconfirmed(page)).not.toBeChecked();

  await page.goto("/es?character=terra&tab=all");
  await waitForHydration(page);
  await expect(unconfirmed(page)).toBeChecked();
  await expect(
    page.getByRole("checkbox", {
      name: "Mostrar primero lo disponible en el inventario",
    }),
  ).toBeChecked();
});

test("the Inventario filters stay after a reload, for each character", async ({
  page,
}) => {
  const search = page.getByRole("searchbox", { name: "Filtra los comandos…" });
  const onlyOwned = page.getByRole("checkbox", { name: "Solo los que tengo" });
  const magic = page.getByRole("button", { name: "Magia" });

  await page.goto("/es?character=terra&tab=inventory");
  await waitForHydration(page);
  await magic.click();
  await search.fill("fuego");
  await onlyOwned.check();

  await page.reload();
  await waitForHydration(page);
  await expect(magic).toHaveAttribute("aria-pressed", "true");
  await expect(search).toHaveValue("fuego");
  await expect(onlyOwned).toBeChecked();

  await page.goto("/es?character=ventus&tab=inventory");
  await waitForHydration(page);
  await expect(magic).toHaveAttribute("aria-pressed", "false");
  await expect(search).toHaveValue("");
  await expect(onlyOwned).not.toBeChecked();
});
