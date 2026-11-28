import { expect, test } from "@playwright/test";

test.describe("recipes table without a character", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/es?tab=all");
    await expect(page.getByRole("table")).toBeVisible();
  });

  test("filter buttons come before the column names", async ({ page }) => {
    const header = page.getByRole("columnheader", { name: /Resultado/ });
    const filter = header.getByRole("button", { name: /^Filtrar Resultado/ });
    const sort = header.getByRole("button", { name: /^Resultado/ });
    const [filterBox, sortBox] = [
      await filter.boundingBox(),
      await sort.boundingBox(),
    ];
    expect(filterBox && sortBox && filterBox.x < sortBox.x).toBe(true);
  });

  test("has no complexity column", async ({ page }) => {
    await expect(
      page.getByRole("columnheader", { name: /Complejidad/ }),
    ).toHaveCount(0);
  });

  test("has no summary line above the table", async ({ page }) => {
    await expect(
      page.getByText(/todos los personajes y todos los porcentajes/),
    ).toHaveCount(0);
  });

  test("crystal columns show initials and give the full name", async ({
    page,
  }) => {
    const header = page.getByRole("columnheader", { name: "Cristal puro" });
    await expect(header).toContainText("Pu");
    await expect(header).toHaveAttribute("title", "Cristal puro");
    await expect(
      page.getByRole("columnheader", { name: "Cristal de poder" }),
    ).toContainText("Po");
  });
});

test.describe("recipes table with a character", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/es?tab=all&character=terra");
    await expect(page.getByRole("table")).toBeVisible();
  });

  test("the inventory order option needs a character", async ({ page }) => {
    await page.goto("/es?tab=all");
    await expect(page.getByRole("table")).toBeVisible();
    await expect(
      page.getByRole("checkbox", {
        name: "Mostrar primero lo disponible en el inventario",
      }),
    ).toHaveCount(0);
  });
});
