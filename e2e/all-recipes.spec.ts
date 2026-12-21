import { expect, type Locator, type Page, test } from "@playwright/test";
import { waitForHydration } from "./helpers";

function recipeRow(page: Page, result: string, ingredients: string[]) {
  let row = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: result }) });
  for (const ingredient of ingredients)
    row = row.filter({ hasText: ingredient });
  return row;
}

// Cells after the row header: ingredients, success, then one cell for each crystal.
const SUCCESS = 1;

async function openFilter(page: Page, column: string) {
  await page
    .getByRole("button", { name: new RegExp(`^Filtrar ${column}`) })
    .click();
  return page.getByRole("searchbox", { name: `Buscar en ${column}` });
}

const recipeCount = (page: Page) => page.getByText(/^Recetas: \d+$/);

// Clicks circle N of a level slider. The CSS draws the circles on ::before, one every width / levels.
async function clickLevel(slider: Locator, level: number) {
  const slot = await slider.evaluate(
    (element) =>
      Number.parseFloat(getComputedStyle(element, "::before").width) /
      Number(element.getAttribute("aria-valuemax")),
  );
  const box = await slider.boundingBox();
  await slider.click({
    position: { x: (level - 0.5) * slot, y: (box?.height ?? 0) / 2 },
  });
}

// One table body for each recipe.
const recipeBodies = (page: Page) => page.locator("tbody");

test.describe("recipes table without a character", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/es/all");
    await waitForHydration(page);
    await expect(page.getByRole("table")).toBeVisible();
  });

  test("the results have no controls", async ({ page }) => {
    await expect(
      page.getByRole("rowheader").getByRole("button", {
        name: /^Combinar$|al inventario/,
      }),
    ).toHaveCount(0);
  });

  test("a success note spans the ingredients and success columns", async ({
    page,
  }) => {
    await page
      .getByRole("checkbox", { name: "Solo datos sin confirmar" })
      .check();
    const row = recipeBodies(page).filter({
      has: page.getByRole("rowheader", { name: "Biodescarga" }),
    });
    await expect(row.locator("td[colspan='2']")).toContainText(
      "Dato sin confirmar",
    );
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

  test("the expand button stays on the line of its command", async ({
    page,
  }) => {
    const row = recipeRow(page, "Asalto gélido", [
      "Hielo++",
      "Cuadro de minas",
    ]);
    const toggle = row.getByRole("button", {
      name: "Mostrar recetas de Hielo++",
    });
    const command = row
      .locator("[data-category]")
      .filter({ hasText: /^Hielo\+\+/ })
      .first();
    const [toggleBox, commandBox] = [
      await toggle.boundingBox(),
      await command.boundingBox(),
    ];
    expect(
      toggleBox &&
        commandBox &&
        Math.abs(
          toggleBox.y +
            toggleBox.height / 2 -
            (commandBox.y + commandBox.height / 2),
        ) < 4,
    ).toBe(true);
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

  test("one 'Todos' pill when all characters share the percentage", async ({
    page,
  }) => {
    const all100 = recipeRow(page, "Impulso gélido", [
      "Hoja gélida",
      "Impulso aéreo",
    ])
      .getByRole("cell")
      .nth(SUCCESS);
    await expect(all100.getByText("Todos", { exact: true })).toBeVisible();
    await expect(all100).not.toContainText("%");
    await expect(all100.locator("[data-character]")).toHaveCount(0);

    const all90 = recipeRow(page, "Estocada veloz", ["Cisco", "Impulso aéreo"])
      .getByRole("cell")
      .nth(SUCCESS);
    await expect(all90.getByText("Todos", { exact: true })).toBeVisible();
    await expect(all90).toContainText("90 %");
  });

  test("one pill for each character when the percentages differ", async ({
    page,
  }) => {
    const mixed = recipeRow(page, "Cisco", ["Cisco volátil", "Hoja afortunada"])
      .getByRole("cell")
      .nth(SUCCESS);
    await expect(mixed.locator("[data-character]")).toHaveText([
      "Aqua",
      "Terra",
      "Ventus 90 %",
    ]);
  });

  test("characters that cannot use the recipe have no pill", async ({
    page,
  }) => {
    const partial = recipeRow(page, "Buscador", ["Embestida", "Imán+"])
      .getByRole("cell")
      .nth(SUCCESS);
    await expect(partial.locator("[data-character]")).toHaveText([
      "Aqua",
      "Ventus",
    ]);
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

  test("the abilities filter uses OR logic and highlights the matches", async ({
    page,
  }) => {
    const search = await openFilter(page, "Habilidades");
    await search.fill("una vez");
    await page.getByRole("checkbox", { name: "Una vez más" }).check();
    await expect(recipeCount(page)).toHaveText("Recetas: 32");
    await search.fill("estertor");
    await page.getByRole("checkbox", { name: "Último estertor" }).check();
    await expect(recipeCount(page)).toHaveText("Recetas: 67");
    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("button", { name: "Filtrar Habilidades. Elegidos: 2" }),
    ).toBeFocused();
    const firstRow = recipeBodies(page).first();
    await expect(firstRow.locator("[data-match]").first()).toContainText(
      "coincide con el filtro",
    );
    await page
      .getByRole("button", { name: "Quitar Una vez más del filtro" })
      .click();
    await expect(recipeCount(page)).toHaveText("Recetas: 35");
  });

  test("the filter search is fuzzy", async ({ page }) => {
    const search = await openFilter(page, "Resultado");
    await search.fill("zntsk");
    await expect(
      page.getByRole("checkbox", { name: "Zantetsuken" }),
    ).toBeVisible();
  });

  test("the clear button is on the line of the filter search, after it", async ({
    page,
  }) => {
    const search = await openFilter(page, "Resultado");
    const clear = page.getByRole("button", { name: "Quitar este filtro" });
    const [searchBox, clearBox] = [
      await search.boundingBox(),
      await clear.boundingBox(),
    ];
    if (!searchBox || !clearBox) throw new Error("No boxes");
    expect(clearBox.x).toBeGreaterThanOrEqual(searchBox.x + searchBox.width);
    const middle = (box: { y: number; height: number }) =>
      box.y + box.height / 2;
    expect(Math.abs(middle(clearBox) - middle(searchBox))).toBeLessThan(2);
  });

  test("applied filter pills are purple for all command types", async ({
    page,
  }) => {
    const search = await openFilter(page, "Resultado");
    await search.fill("zntsk");
    await page.getByRole("checkbox", { name: "Zantetsuken" }).check();
    await page.keyboard.press("Escape");
    const chip = page
      .getByRole("listitem")
      .filter({
        has: page.getByRole("button", {
          name: "Quitar Zantetsuken del filtro",
        }),
      })
      .locator("[data-category]")
      .first();
    await expect(chip).toHaveAttribute("data-category", "attack");
    const fill = await chip.evaluate(
      (element) => getComputedStyle(element, "::before").backgroundImage,
    );
    // --slot-other: #8456e0 to #45258f.
    expect(fill).toContain("rgb(132, 86, 224)");
  });

  test("only unconfirmed data", async ({ page }) => {
    await page
      .getByRole("checkbox", { name: "Solo datos sin confirmar" })
      .check();
    await expect(recipeCount(page)).toHaveText("Recetas: 8");
    // Each recipe is one table body; an abilities note uses a second row.
    for (const row of await recipeBodies(page).all()) {
      await expect(row.getByText("Dato sin confirmar")).toBeVisible();
    }
  });
});

test.describe("recipes table with a character", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/es/terra/all");
    await waitForHydration(page);
    await expect(page.getByRole("table")).toBeVisible();
  });

  test("shows only the character's recipes and percentage", async ({
    page,
  }) => {
    await expect(recipeCount(page)).toHaveText("Recetas: 184");
    await expect(page.getByRole("columnheader", { name: /Éxito/ })).toHaveCount(
      0,
    );
    const result = recipeRow(page, "Estocada veloz", [
      "Cisco",
      "Impulso aéreo",
    ]).getByRole("rowheader");
    await expect(result).toHaveAccessibleName(/Estocada veloz.*Éxito: 90 %/);
    await expect(result.locator("[data-character]")).toHaveCount(0);
    const [button, chance] = [
      await result.getByRole("button", { name: "Combinar" }).boundingBox(),
      await result.getByText("90 %").boundingBox(),
    ];
    if (!button || !chance) throw new Error("No boxes");
    // The percentage is on the line of the button, right after it.
    expect(chance.x).toBeGreaterThanOrEqual(button.x + button.width);
    const middle = (box: { y: number; height: number }) =>
      box.y + box.height / 2;
    expect(Math.abs(middle(chance) - middle(button))).toBeLessThan(2);
  });

  test("a 100 % recipe shows no percentage", async ({ page }) => {
    const result = recipeRow(page, "Aero+", ["Cisco volátil", "Aero"])
      .first()
      .getByRole("rowheader");
    await expect(result).not.toContainText("%");
  });

  test("each result has its inventory controls and the meld button", async ({
    page,
  }) => {
    const rowHeaders = page.getByRole("rowheader");
    await expect(rowHeaders).toHaveCount(184);
    await expect(
      rowHeaders.getByRole("button", { name: "Combinar" }),
    ).toHaveCount(184);
    await expect(
      rowHeaders.getByRole("button", { name: /^Añadir .* al inventario$/ }),
    ).toHaveCount(184);

    const row = recipeRow(page, "Estocada veloz", ["Cisco", "Impulso aéreo"]);
    const result = row.getByRole("rowheader");
    const count = (name: string, value: number) =>
      row.getByRole("group", { name: `${name} en el inventario: ${value}` });
    await result
      .getByRole("button", { name: "Añadir Estocada veloz al inventario" })
      .click();
    await expect(count("Estocada veloz", 1)).toBeVisible();
    // The controls are not part of the name of the row.
    await expect(result).toHaveAccessibleName(
      /^Estocada veloz \(.+\) Éxito: 90 %$/,
    );

    for (const ingredient of ["Cisco", "Impulso aéreo"]) {
      await row
        .getByRole("button", { name: `Añadir ${ingredient} al inventario` })
        .click();
    }
    await result.getByRole("button", { name: "Combinar" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Confirmar" })
      .click();
    await expect(count("Estocada veloz", 2)).toBeVisible();
    await expect(count("Cisco", 0)).toBeVisible();
    await expect(count("Impulso aéreo", 0)).toBeVisible();
  });

  test("on a phone, the result column scrolls away with the table", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const first = page.getByRole("rowheader").first();
    await expect(first).toHaveCSS("position", "static");
    await page.setViewportSize({ width: 1280, height: 720 });
    await expect(first).toHaveCSS("position", "sticky");
  });

  test("a recipe below the low limit also has the meld button", async ({
    page,
  }) => {
    // The table shows these recipes even when the recipe trees hide them (R27a).
    const low = page
      .getByRole("rowheader", { name: /Éxito: [1-6]?\d\D?%$/ })
      .first();
    await low.getByRole("button", { name: "Combinar" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });

  test("an on/off ability keeps its switch in the pill", async ({ page }) => {
    const row = recipeRow(page, "Aero+", ["Cisco volátil", "Aero"]);
    const pill = row
      .locator("[data-size='small']")
      .filter({ hasText: "Hoja sana" });
    const toggle = pill.getByRole("switch", { name: "Tengo Hoja sana" });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  test("a stacking ability sets its level with circles under the pill", async ({
    page,
  }) => {
    const row = recipeRow(page, "Aero+", ["Cisco volátil", "Aero"]).first();
    const pill = row
      .locator("[data-size='small']")
      .filter({ hasText: "Barrera Hielo" });
    await expect(pill.getByRole("button")).toHaveCount(0);
    const slider = row.getByRole("slider", { name: "Barrera Hielo" });
    await expect(slider).toHaveAttribute("aria-valuetext", "nivel 0 de 2");
    // No − and + buttons in the ability cell.
    await expect(
      slider.locator("xpath=ancestor::td[1]").getByRole("button"),
    ).toHaveCount(0);
    const [pillBox, sliderBox] = [
      await pill.boundingBox(),
      await slider.boundingBox(),
    ];
    if (!pillBox || !sliderBox) throw new Error("No boxes");
    expect(sliderBox.y).toBeGreaterThanOrEqual(pillBox.y + pillBox.height);
    // The circles never make the bar wider.
    expect(sliderBox.x + sliderBox.width).toBeLessThanOrEqual(
      pillBox.x + pillBox.width,
    );

    // An empty circle fills up to it; a filled circle empties it and the circles after it.
    await clickLevel(slider, 2);
    await expect(slider).toHaveAttribute("aria-valuenow", "2");
    await clickLevel(slider, 1);
    await expect(slider).toHaveAttribute("aria-valuenow", "0");

    // The keyboard changes one level at a time, inside 0 to the maximum.
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveAttribute("aria-valuenow", "1");
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveAttribute("aria-valuenow", "2");
    await page.keyboard.press("Home");
    await expect(slider).toHaveAttribute("aria-valuenow", "0");
  });

  test("an ability at its maximum level is dimmed", async ({ page }) => {
    const row = recipeRow(page, "Aero+", ["Cisco volátil", "Aero"]).first();
    const stack = (name: string) =>
      row
        .locator("[data-size='small']")
        .filter({ hasText: name })
        .locator("..");
    await expect(stack("Hoja sana")).not.toHaveAttribute("data-complete");
    await row.getByRole("switch", { name: "Tengo Hoja sana" }).click();
    await expect(stack("Hoja sana")).toHaveAttribute("data-complete");
    const slider = row.getByRole("slider", { name: "Barrera Hielo" });
    await clickLevel(slider, 1);
    await expect(stack("Barrera Hielo")).not.toHaveAttribute("data-complete");
    await clickLevel(slider, 2);
    await expect(stack("Barrera Hielo")).toHaveAttribute("data-complete");
    await expect(stack("Barrera Hielo")).toHaveCSS("opacity", "0.45");
  });

  test("recipes that the inventory can make can come first", async ({
    page,
  }) => {
    const row = recipeRow(page, "Estocada veloz", ["Cisco", "Impulso aéreo"]);
    for (const ingredient of ["Cisco", "Impulso aéreo"]) {
      await row
        .getByRole("button", { name: `Añadir ${ingredient} al inventario` })
        .first()
        .click();
      await expect(
        row
          .getByRole("group", { name: `${ingredient} en el inventario: 1` })
          .first(),
      ).toBeVisible();
    }
    // One key for each recipe: the full text of its table body. Not innerText: it leaves out the
    // cell content that the browser skips off screen (content-visibility).
    const keys = () => recipeBodies(page).allTextContents();
    const before = await keys();
    const option = page.getByRole("checkbox", {
      name: "Mostrar primero lo disponible en el inventario",
    });
    await option.check();
    // "Estocada veloz" comes first in name order inside the ready group.
    await expect(recipeBodies(page).first()).toContainText("Estocada veloz");
    const after = await keys();
    const target = before.find(
      (key) =>
        key.startsWith("Estocada veloz") &&
        key.includes("Cisco") &&
        key.includes("Impulso aéreo"),
    );
    expect(target).toBeDefined();

    // A stable split: the first group (with the target), then the rest, both in the table order.
    const inOrder = (part: string[]) => {
      const set = new Set(part);
      return before.filter((key) => set.has(key));
    };
    const split = after.findIndex((_, index) => {
      if (index === 0) return false;
      const first = after.slice(0, index);
      const rest = after.slice(index);
      return (
        first.includes(target as string) &&
        JSON.stringify(first) === JSON.stringify(inOrder(first)) &&
        JSON.stringify(rest) === JSON.stringify(inOrder(rest))
      );
    });
    expect(split).toBeGreaterThan(0);
    expect(after.indexOf(target as string)).toBeLessThan(
      before.indexOf(target as string),
    );
    await option.uncheck();
    await expect(recipeBodies(page).first()).not.toContainText(
      "Estocada veloz",
    );
    expect(await keys()).toEqual(before);
  });

  test("the inventory order option needs a character", async ({ page }) => {
    await page.goto("/es/all");
    await waitForHydration(page);
    await expect(page.getByRole("table")).toBeVisible();
    await expect(
      page.getByRole("checkbox", {
        name: "Mostrar primero lo disponible en el inventario",
      }),
    ).toHaveCount(0);
  });

  test("ability cells are top aligned", async ({ page }) => {
    const row = recipeRow(page, "Aero+", ["Cisco volátil", "Aero"]).first();
    const tops = await row
      .locator("td[class*='abilityCell'] > :first-child")
      .evaluateAll((elements) =>
        elements.map((element) =>
          Math.round(element.getBoundingClientRect().top),
        ),
      );
    expect(new Set(tops).size).toBe(1);
  });

  test("only unconfirmed data for the character", async ({ page }) => {
    await page
      .getByRole("checkbox", { name: "Solo datos sin confirmar" })
      .check();
    await expect(recipeCount(page)).toHaveText("Recetas: 2");
  });
});
