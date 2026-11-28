import { expect, test } from "@playwright/test";

test.describe("character selection", () => {
  test("without a character, the header has the same character buttons", async ({
    page,
  }) => {
    await page.goto("/es");
    await expect(page.getByRole("table")).toBeVisible();
    const title = await page.getByRole("heading", { level: 1 }).boundingBox();
    const button = await page
      .locator("label[data-character=aqua]")
      .boundingBox();
    if (!title || !button) throw new Error("No boxes");
    // The buttons are on the line of the title, centered on it.
    expect(
      Math.abs(title.y + title.height / 2 - (button.y + button.height / 2)),
    ).toBeLessThan(2);
    // The "Personaje" title is only for screen readers (a 1 px visually hidden legend).
    const legend = await page.locator("legend").first().boundingBox();
    expect(legend && legend.width <= 1 && legend.height <= 1).toBe(true);
  });

  test("selecting a character keeps the focus on it", async ({ page }) => {
    await page.goto("/es");
    await page.locator("label[data-character=terra]").click();
    await expect(page).toHaveURL(/character=terra/);
    await expect(page.getByRole("radio", { name: "Terra" })).toBeFocused();
    await expect(
      page.getByRole("tab", { name: "Recetas", exact: true }),
    ).toHaveAttribute("aria-selected", "true");
  });

  test("clicking the selected character clears it and opens Recetas", async ({
    page,
  }) => {
    await page.goto("/es?character=aqua&tab=inventory");
    await page.locator("label[data-character=aqua]").click();
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("radio", { name: "Aqua" })).toBeFocused();
  });

  test("Space on the selected character clears it", async ({ page }) => {
    await page.goto("/es?character=terra");
    await page.getByRole("radio", { name: "Terra" }).focus();
    await page.keyboard.press("Space");
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByRole("radio", { name: "Terra" })).not.toBeChecked();
  });

  test("arrow keys change the character and keep the focus on it", async ({
    page,
  }) => {
    await page.goto("/es?character=ventus&tab=inventory");
    await page.getByRole("radio", { name: "Ventus" }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page).toHaveURL(/character=terra/);
    await expect(page.getByRole("radio", { name: "Terra" })).toBeFocused();
  });
});

test.describe("without a character", () => {
  test("Inventario is a disabled tab that says why", async ({ page }) => {
    await page.goto("/es");
    await expect(page.getByRole("tab")).toHaveText([
      "Recetas",
      "Inventario",
      "Agradecimientos",
    ]);
    const inventory = page.getByRole("tab", { name: "Inventario" });
    await expect(inventory).toHaveAttribute("aria-disabled", "true");
    await expect(inventory).toHaveAttribute(
      "title",
      "Elige un personaje para gestionar su inventario",
    );
    await expect(inventory).toHaveAccessibleDescription(
      "Elige un personaje para gestionar su inventario",
    );
    // Playwright does not click an aria-disabled element unless forced; a user can click it.
    await inventory.click({ force: true });
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByRole("table")).toBeVisible();

    // The arrow keys give it the focus, so screen readers read why, but it does not open.
    await page.getByRole("tab", { name: "Recetas", exact: true }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(inventory).toBeFocused();
    await expect(inventory).toHaveAttribute("aria-selected", "false");
  });

  test("the legend shows, without the inventory controls", async ({ page }) => {
    const legend = page.locator("details").filter({ hasText: "Leyenda" });
    await page.goto("/es");
    await legend.getByText("Leyenda").click();
    await expect(legend).toContainText("Tipos de comando");
    await expect(legend).toContainText("Se repite");
    await expect(legend).not.toContainText(/inventario/i);
    await page.goto("/es?character=terra");
    await legend.getByText("Leyenda").click();
    await expect(legend).toContainText("Copias en tu inventario");
  });

  test("the low-percentage option is only in Recetas with a character", async ({
    page,
  }) => {
    const option = page.getByRole("checkbox", {
      name: /Mostrar recetas por debajo/,
    });
    await page.goto("/es");
    await expect(page.getByRole("table")).toBeVisible();
    await expect(option).toHaveCount(0);
    await page.goto("/es?character=terra&tab=inventory");
    await expect(page.getByRole("tab", { name: "Inventario" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(option).toHaveCount(0);
    await page.goto("/es?character=terra");
    await expect(option).toBeVisible();
  });
});

test.describe("tabs", () => {
  test("the tabs are in order, with the full recipe list first", async ({
    page,
  }) => {
    await page.goto("/es?character=terra");
    await expect(page.getByRole("tab")).toHaveText([
      "Recetas",
      "Inventario",
      "Agradecimientos",
    ]);
  });

  test("a change after the Back button starts from the URL after Back", async ({
    page,
  }) => {
    await page.goto("/es?character=terra");
    await page.getByRole("tab", { name: "Inventario" }).click();
    await expect(page).toHaveURL(/tab=inventory/);
    await page.goBack();
    await expect(page).not.toHaveURL(/tab=inventory/);
    await page
      .getByRole("checkbox", { name: /Mostrar recetas por debajo/ })
      .click();
    await expect(page).toHaveURL(/\/es\?character=terra&low=1$/);
  });

  test("Home and End move between tabs", async ({ page }) => {
    await page.goto("/es?character=terra");
    await page.getByRole("tab", { name: "Recetas", exact: true }).focus();
    await page.keyboard.press("End");
    await expect(
      page.getByRole("tab", { name: "Agradecimientos" }),
    ).toBeFocused();
    await page.keyboard.press("Home");
    await expect(
      page.getByRole("tab", { name: "Recetas", exact: true }),
    ).toBeFocused();
  });
});

test.describe("theme", () => {
  test("the theme and the character stay selected after a language change", async ({
    page,
  }) => {
    // "Inventario": a lighter tab, because this test is about the theme and the character, not the table.
    await page.goto("/es?character=terra&tab=inventory");
    await expect(page.getByRole("radio", { name: "Sistema" })).toBeChecked();
    await page.getByRole("link", { name: "Inglés" }).click();
    await expect(
      page.getByRole("tab", { name: "Recipes", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("radio", { name: "System" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Terra" })).toBeChecked();
    await page.getByRole("radio", { name: "Dark" }).check();
    await page.getByRole("link", { name: "Spanish" }).click();
    await expect(
      page.getByRole("tab", { name: "Recetas", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("radio", { name: "Oscuro" })).toBeChecked();
    await expect(page.getByRole("radio", { name: "Terra" })).toBeChecked();
    await page.getByRole("radio", { name: "Sistema" }).check();
  });

  test("switching the theme does not move or resize the theme buttons", async ({
    page,
  }) => {
    await page.goto("/es");
    const options = page.locator("fieldset").first().locator("label");
    const boxes = () =>
      options.evaluateAll((labels) =>
        labels.map((label) => {
          const { x, y, width, height } = label.getBoundingClientRect();
          return { x, y, width, height };
        }),
      );
    const before = await boxes();
    for (const name of ["Claro", "Oscuro", "Sistema"]) {
      await page.getByRole("radio", { name }).check();
      expect(await boxes()).toEqual(before);
    }
  });

  test("the selected theme stays after a reload", async ({ page }) => {
    await page.goto("/es");
    await page.getByRole("radio", { name: "Oscuro" }).check();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("radio", { name: "Sistema" }).check();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
  });
});

test.describe("inventory", () => {
  test("the inventory shows the crystals", async ({ page }) => {
    await page.goto("/es?character=terra&tab=inventory");
    await expect(
      page.getByRole("heading", { name: "Cristales" }),
    ).toBeVisible();
  });
});

test.describe("acknowledgements", () => {
  test("clearing the character keeps the acknowledgements open", async ({
    page,
  }) => {
    await page.goto("/es?character=aqua&tab=credits");
    await page.locator("label[data-character=aqua]").click();
    await expect(page).toHaveURL(/\/es\?tab=credits$/);
    await expect(
      page.getByRole("tab", { name: "Agradecimientos" }),
    ).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("server rendering", () => {
  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the recipes table is in the HTML", async ({ page }) => {
      await page.goto("/es");
      await expect(page.getByText(/Cargando/)).toHaveCount(0);
      await expect(
        page.getByRole("tab", { name: "Recetas", selected: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("columnheader", { name: /Resultado/ }),
      ).toBeVisible();
    });

    test("the URL selects the character and the tab", async ({ page }) => {
      await page.goto("/en?character=terra&tab=inventory");
      await expect(page.locator("[data-character=terra] input")).toBeChecked();
      await expect(
        page.getByRole("tab", { name: "Inventory", selected: true }),
      ).toBeVisible();
    });
  });

  test("the page hydrates without errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    for (const url of ["/es", "/es?character=terra", "/en?tab=credits"]) {
      await page.goto(url);
      await page.waitForLoadState("networkidle");
    }
    // A language change renders the page again in the browser only.
    await page.getByRole("link", { name: "Spanish" }).click();
    await expect(page).toHaveURL(/\/es\?tab=credits/);
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  test("the page loads only the text of its language", async ({ page }) => {
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script")
        scripts.push(response.text().catch(() => ""));
    });
    await page.goto("/es");
    await page.waitForLoadState("networkidle");
    await expect(page.getByRole("tab", { name: "Recetas" })).toBeVisible();
    // "Clear all filters" is the English text of "Quitar todos los filtros": no script has it.
    for (const script of await Promise.all(scripts))
      expect(script).not.toContain("Clear all filters");
  });
});
