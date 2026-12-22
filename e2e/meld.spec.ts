import { expect, test } from "@playwright/test";
import { describeFocus, waitForHydration, waitForImages } from "./helpers";

test.describe("character selection", () => {
  test("without a character, the header has the same character buttons", async ({
    page,
  }) => {
    await page.goto("/es");
    await waitForHydration(page);
    await expect(page.getByRole("table")).toBeVisible();
    const title = await page.getByRole("heading", { level: 1 }).boundingBox();
    const button = await page
      .getByRole("radio", { name: "Aqua" })
      .boundingBox();
    if (!title || !button) throw new Error("No boxes");
    // The buttons are on the line of the title, centered on it.
    expect(
      Math.abs(title.y + title.height / 2 - (button.y + button.height / 2)),
    ).toBeLessThan(2);
    // The "Personaje" title is only for screen readers (a 1 px visually hidden label).
    const group = page.getByRole("radiogroup", { name: "Personaje" });
    const label = await group.getByText("Personaje").boundingBox();
    expect(label && label.width <= 1 && label.height <= 1).toBe(true);
  });

  test("selecting a character keeps the focus on it", async ({ page }) => {
    await page.goto("/es");
    await waitForHydration(page);
    await page.getByRole("radio", { name: "Terra" }).click();
    await expect(page).toHaveURL(/\/terra(\/|\?|$)/);
    await expect(page.getByRole("radio", { name: "Terra" })).toBeFocused();
    await expect(
      page.getByRole("tab", { name: "Recetas", exact: true }),
    ).toHaveAttribute("aria-selected", "true");
  });

  test("clicking the selected character clears it and opens Recetas", async ({
    page,
  }) => {
    await page.goto("/es/aqua/inventory");
    await waitForHydration(page);
    await page.getByRole("radio", { name: "Aqua" }).click();
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("radio", { name: "Aqua" })).toBeFocused();
  });

  test("Space on the selected character clears it", async ({ page }) => {
    await page.goto("/es/terra");
    await waitForHydration(page);
    await page.getByRole("radio", { name: "Terra" }).focus();
    await page.keyboard.press("Space");
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByRole("radio", { name: "Terra" })).not.toBeChecked();
  });

  test("a held Space key clicks only once", async ({ page }) => {
    await page.goto("/es/terra");
    await waitForHydration(page);
    await page.getByRole("radio", { name: "Terra" }).focus();
    // The second down event is a key repeat.
    await page.keyboard.down("Space");
    await page.keyboard.down("Space");
    await expect(page).toHaveURL(/\/terra(\/|\?|$)/);
    await page.keyboard.up("Space");
    await expect(page).toHaveURL(/\/es$/);
    await expect(page.getByRole("radio", { name: "Terra" })).not.toBeChecked();
  });

  test("arrow keys change the character and keep the focus on it", async ({
    page,
  }) => {
    await page.goto("/es/ventus/inventory");
    await waitForHydration(page);
    await page.getByRole("radio", { name: "Ventus" }).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page).toHaveURL(/\/terra(\/|\?|$)/);
    await expect(page.getByRole("radio", { name: "Terra" })).toBeFocused();
  });
});

test.describe("navigation without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the character and tab links load the right page", async ({ page }) => {
    const terra = page.getByRole("radio", { name: "Terra" });
    await page.goto("/es");
    await terra.click();
    await expect(page).toHaveURL(/\/es\/terra$/);
    await expect(terra).toBeChecked();
    await page.getByRole("tab", { name: "Inventario" }).click();
    await expect(page).toHaveURL(/\/es\/terra\/inventory$/);
    await expect(page.getByRole("tab", { name: "Inventario" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.getByRole("tab", { name: "Recetas", exact: true }).click();
    await expect(page).toHaveURL(/\/es\/terra\/all$/);
    // The link of the selected character clears it.
    await terra.click();
    await expect(page).toHaveURL(/\/es\/all$/);
    await expect(terra).not.toBeChecked();
  });

  // The static HTML has no query, so the low-percentage option needs JavaScript.
  test("the low-percentage link opens the page with the option off", async ({
    page,
  }) => {
    const lowOption = page.getByRole("checkbox", {
      name: /Mostrar recetas por debajo/,
    });
    await page.goto("/es/terra/all");
    await lowOption.click();
    await expect(page).toHaveURL(/\/es\/terra\/all\?low=1$/);
    await expect(lowOption).not.toBeChecked();
  });

  test("Tab reaches each character and each tab", async ({ page }) => {
    await page.goto("/es/terra");
    for (const name of ["Aqua", "Terra", "Ventus"]) {
      await expect(page.getByRole("radio", { name })).toHaveAttribute(
        "tabindex",
        "0",
      );
    }
    for (const name of ["Recetas", "Inventario", "Agradecimientos"]) {
      await expect(
        page.getByRole("tab", { name, exact: true }),
      ).toHaveAttribute("tabindex", "0");
    }
  });
});

test("after hydration, the links change the page without a reload", async ({
  page,
}) => {
  const pages: string[] = [];
  page.on("request", (request) => {
    const { pathname } = new URL(request.url());
    if (pathname.startsWith("/es") && !pathname.endsWith(".json")) {
      pages.push(`${request.resourceType()} ${pathname}`);
    }
  });
  await page.goto("/es/terra");
  // After hydration, only the selected tab is in the Tab order.
  await expect(
    page.getByRole("tab", { name: "Inventario", exact: true }),
  ).toHaveAttribute("tabindex", "-1");
  // When the page is ready, the pages of the other characters load in the background, each one
  // in one file without a tab.
  await expect
    .poll(() =>
      pages.filter((request) => !request.startsWith("document")).sort(),
    )
    .toEqual(["fetch /es", "fetch /es/aqua", "fetch /es/ventus"]);
  pages.length = 0;
  // Each page has the panels of all its tabs: they switch without a request, also with the Back button.
  await page.getByRole("tab", { name: "Inventario" }).click();
  await expect(page).toHaveURL(/\/es\/terra\/inventory$/);
  // The hidden panels are inert; the role engine of Playwright still finds them, so the name selects the panel.
  await expect(
    page.getByRole("tabpanel", { name: "Inventario" }),
  ).toContainText("Cristales");
  await page.goBack();
  await expect(page).toHaveURL(/\/es\/terra$/);
  await expect(page.getByRole("table")).toBeVisible();
  await page.getByRole("tab", { name: "Agradecimientos" }).click();
  await expect(
    page.getByRole("tabpanel", { name: "Agradecimientos" }),
  ).toContainText("Jaeguer");
  expect(pages).toEqual([]);
  // The ClientRouter loads the file of the other character with fetch: the document stays.
  await page.getByRole("radio", { name: "Aqua" }).click();
  await expect(page).toHaveURL(/\/es\/aqua\/credits$/);
  await expect(
    page.getByRole("tabpanel", { name: "Agradecimientos" }),
  ).toBeVisible();
  await expect(page.getByRole("radio", { name: "Aqua" })).toBeChecked();
  expect(pages.filter((request) => request.startsWith("document"))).toEqual([]);
  // The file of Aqua is in memory since the page was ready. The new page loads the file of Terra.
  expect(pages.filter((request) => request.includes("/es/aqua"))).toEqual([]);
});

test.describe("without a character", () => {
  test("Inventario is a disabled tab that says why", async ({ page }) => {
    await page.goto("/es");
    await waitForHydration(page);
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
    await waitForHydration(page);
    await legend.getByText("Leyenda").click();
    await expect(legend).toContainText("Tipos de comando");
    await expect(legend).toContainText("Se repite");
    await expect(legend).not.toContainText(/inventario/i);
    await page.goto("/es/terra");
    await waitForHydration(page);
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
    await waitForHydration(page);
    await expect(page.getByRole("table")).toBeVisible();
    await expect(option).toHaveCount(0);
    await page.goto("/es/terra/inventory");
    await waitForHydration(page);
    await expect(page.getByRole("tab", { name: "Inventario" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(option).toHaveCount(0);
    await page.goto("/es/terra");
    await waitForHydration(page);
    await expect(option).toBeVisible();
  });
});

test.describe("tabs", () => {
  test("the tabs are in order, with the full recipe list first", async ({
    page,
  }) => {
    await page.goto("/es/terra");
    await waitForHydration(page);
    await expect(page.getByRole("tab")).toHaveText([
      "Recetas",
      "Inventario",
      "Agradecimientos",
    ]);
  });

  test("a change after the Back button starts from the URL after Back", async ({
    page,
  }) => {
    await page.goto("/es/terra");
    await waitForHydration(page);
    await page.getByRole("tab", { name: "Inventario" }).click();
    await expect(page).toHaveURL(/\/inventory/);
    await page.goBack();
    await expect(page).not.toHaveURL(/\/inventory/);
    await page
      .getByRole("checkbox", { name: /Mostrar recetas por debajo/ })
      .click();
    await expect(page).toHaveURL(/\/es\/terra\?low=1$/);
  });

  test("Home and End move between tabs", async ({ page }) => {
    await page.goto("/es/terra");
    await waitForHydration(page);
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

test.describe("meld dialog", () => {
  test("closing the dialog returns the focus to its button", async ({
    page,
  }) => {
    await page.goto("/es/terra");
    await waitForHydration(page);
    await page
      .getByRole("button", { name: /Mostrar recetas de/ })
      .first()
      .click();
    const button = page
      .getByRole("listitem")
      .getByRole("button", { name: "Combinar", exact: true })
      .first();
    await button.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    expect(await describeFocus(page)).toMatch(/^button:/);
    await expect(button).toBeFocused();
  });
});

test.describe("theme", () => {
  test("the theme and the character stay selected after a language change", async ({
    page,
  }) => {
    // "Inventario": a lighter tab, because this test is about the theme and the character, not the table.
    await page.goto("/es/terra/inventory");
    await waitForHydration(page);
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
    await waitForHydration(page);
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
    await waitForHydration(page);
    await page.getByRole("radio", { name: "Oscuro" }).check();
    await page.reload();
    await waitForHydration(page);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("radio", { name: "Sistema" }).check();
    await expect(page.locator("html")).not.toHaveAttribute("data-theme", /.+/);
  });
});

test.describe("inventory", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/es/terra/inventory");
    await waitForHydration(page);
    await expect(
      page.getByRole("heading", { name: "Cristales" }),
    ).toBeVisible();
  });

  test("hides the command types that are never meld ingredients", async ({
    page,
  }) => {
    const headings = page.getByRole("heading", { level: 4 });
    await expect(headings).toHaveText([
      /^Ataque/,
      /^Magia/,
      /^Movimiento/,
      /^Bloqueo/,
      /^Contraataque/,
      /^Habilidad/,
    ]);
  });

  test("the type tabs filter the command list; Comandos shows all types", async ({
    page,
  }) => {
    const headings = page.getByRole("heading", { level: 4 });
    await page.getByRole("button", { name: "Magia" }).click();
    await expect(page.getByRole("button", { name: "Magia" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(headings).toHaveText([/^Magia/]);
    await page.getByRole("button", { name: "Comandos" }).click();
    await expect(
      page.getByRole("button", { name: "Comandos" }),
    ).toHaveAttribute("aria-pressed", "true");
    await expect(headings).toHaveCount(6);
  });

  test("the add-command list is in alphabetical order", async ({ page }) => {
    const input = page.getByRole("combobox", { name: "Añadir comando" });
    await input.click();
    await input.fill("ra");
    await page.getByRole("option").first().waitFor();
    const names = await page.getByRole("option").allInnerTexts();
    expect(names.length).toBeGreaterThan(10);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "es")));
  });

  test("the add-command search is inside Comandos and follows the type tab", async ({
    page,
  }) => {
    const commands = page
      .getByRole("heading", { name: "Comandos" })
      .locator("xpath=ancestor::section[1]");
    const input = commands.getByRole("combobox", { name: "Añadir comando" });
    await page.getByRole("button", { name: "Magia" }).click();
    await input.click();
    await input.fill("ra");
    await page.getByRole("option").first().waitFor();
    const names = await page.getByRole("option").allInnerTexts();
    expect(names).toContain("Gravedad");
    expect(names).not.toContain("Carga eléctrica");
  });

  test("a stacking ability stops at its maximum level", async ({ page }) => {
    const add = page.getByRole("button", {
      name: "Añadir Combo+ al inventario",
    });
    for (let i = 0; i < 3; i++) await add.click();
    await expect(
      page.getByRole("group", { name: "Combo+: nivel 3 de 3" }),
    ).toBeVisible();
    await expect(add).toBeDisabled();
  });

  test("an ability that does not stack is an on/off switch", async ({
    page,
  }) => {
    const toggle = page.getByRole("switch", { name: "Tengo Defensor" });
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "false");
  });

  test("the switch mark is centered in the round end of its pill", async ({
    page,
  }) => {
    const toggle = page.getByRole("switch", { name: "Tengo Defensor" });
    const [button, mark] = await Promise.all([
      toggle.boundingBox(),
      toggle.locator("[data-on], span").first().boundingBox(),
    ]);
    expect(button && mark && Math.abs(button.height - mark.height) < 1).toBe(
      true,
    );
  });
});

test.describe("acknowledgements", () => {
  test("lists the sources, the in-game tests and the license, also without a character", async ({
    page,
  }) => {
    await page.goto("/es");
    await waitForHydration(page);
    await page.getByRole("tab", { name: "Agradecimientos" }).click();
    await expect(page).toHaveURL(/\/credits/);
    const panel = page.getByRole("tabpanel", { name: "Agradecimientos" });
    for (const source of [
      "https://khworld.org/iceberg/?centro=bbscomandos",
      "https://www.khwiki.com/Command_Meld",
      "https://www.khwiki.com/Abilities_(KHBBS)",
      "https://www.khwiki.com/File:Aqua_Sprite_KHBBS.png",
      "https://github.com/Sumolari/kh-bbs-utils",
    ]) {
      await expect(panel.locator(`a[href="${source}"]`)).toHaveCount(1);
    }
    await expect(panel).toContainText("19 de octubre de 2026");
    await expect(panel).toContainText(
      "Archivos descargados el 27 de noviembre de 2026",
    );
    await expect(panel).toContainText("Jaeguer");
    await expect(panel).toContainText("Pazaak compartió sus tablas");
    await expect(panel).not.toContainText("Jaeguer123");
    // Each test: a small character badge first, then the command pills.
    const test = panel
      .getByRole("listitem")
      .filter({ hasText: "Único arcano" })
      .filter({ hasText: "Embestida" });
    await expect(test.locator("[data-category]")).toHaveCount(3);
    await expect(
      test.locator(":scope > :first-child[data-character='terra']"),
    ).toHaveAttribute("data-size", "small");
    // In the "Corregidas" group, after the "Confirmadas" group.
    await expect(
      panel.getByRole("heading", { name: "Confirmadas" }),
    ).toBeVisible();
    const corrected = panel.getByRole("heading", { name: "Corregidas" });
    await expect(corrected).toBeVisible();
    await expect(corrected.locator("+ ul").getByRole("listitem")).toHaveCount(
      4,
    );
    await expect(corrected.locator("+ ul")).toContainText("Único arcano");
    await expect(panel).not.toContainText("regla del juego");
    await expect(panel).toContainText("licencia MIT");
    await expect(
      panel.getByRole("link", { name: /Código fuente en GitHub/ }),
    ).toHaveAccessibleName(
      "Código fuente en GitHub (se abre en una pestaña nueva)",
    );
  });

  test("clearing the character keeps the acknowledgements open", async ({
    page,
  }) => {
    await page.goto("/es/aqua/credits");
    await waitForHydration(page);
    await page.getByRole("radio", { name: "Aqua" }).click();
    await expect(page).toHaveURL(/\/es\/credits$/);
    await expect(
      page.getByRole("tab", { name: "Agradecimientos" }),
    ).toHaveAttribute("aria-selected", "true");
  });
});

test.describe("old links with the view in the query", () => {
  test("go to the path of the view and keep the low filter", async ({
    page,
  }) => {
    await page.goto("/es?character=terra&tab=inventory&low=1");
    await expect(page).toHaveURL(/\/es\/terra\/inventory\?low=1$/);
    await expect(page.getByRole("radio", { name: "Terra" })).toBeChecked();
    await expect(
      page.getByRole("tab", { name: "Inventario", selected: true }),
    ).toBeVisible();
  });

  test("without a character, inventory goes to the default view", async ({
    page,
  }) => {
    await page.goto("/en?tab=inventory");
    await expect(page).toHaveURL(/\/en$/);
  });
});

test.describe("static rendering", () => {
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
      await page.goto("/en/terra/inventory");
      await expect(page.getByRole("radio", { name: "Terra" })).toBeChecked();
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
    for (const url of ["/es", "/es/terra", "/en/credits"]) {
      await page.goto(url);
      await waitForHydration(page);
    }
    // A language change renders the page again in the browser only.
    await page.getByRole("link", { name: "Spanish" }).click();
    await expect(page).toHaveURL(/\/es\/credits/);
    await expect(
      page.getByRole("tab", { name: "Agradecimientos", exact: true }),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("each portrait loads a file of the height that it shows at", async ({
    page,
  }) => {
    await page.goto("/es/terra");
    await waitForHydration(page);
    await waitForImages(page);
    // naturalHeight of an image with a srcset is the height of the file divided by its density,
    // so each selected file is loaded again without the srcset.
    const sizes = await page
      .locator("img")
      .evaluateAll((images: HTMLImageElement[]) =>
        Promise.all(
          images
            .filter((image) => image.complete && image.currentSrc)
            .map(async (image) => {
              const file = new Image();
              file.src = image.currentSrc;
              await file.decode();
              return {
                shown: image.getBoundingClientRect().height,
                file: file.naturalHeight,
                avif: image.currentSrc.endsWith(".avif"),
              };
            }),
        ),
      );
    expect(sizes.length).toBeGreaterThan(0);
    // The test browser has 1 device pixel per CSS pixel, so the file has the CSS height.
    for (const size of sizes)
      expect(size).toEqual({ shown: size.file, file: size.file, avif: true });
    expect(new Set(sizes.map((size) => size.file))).toEqual(new Set([20, 32]));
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

  test("the HTML names each module that the page loads at the start", async ({
    page,
  }) => {
    const modules: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script")
        modules.push(new URL(request.url()).pathname);
    });
    await page.goto("/es/terra");
    await waitForHydration(page);
    // The modules that the page loads later, on a user action, are not in the HTML.
    const inHtml = await page.evaluate(() =>
      [
        ...document.querySelectorAll<HTMLScriptElement>("script[src]"),
        ...document.querySelectorAll<HTMLLinkElement>(
          'link[rel="modulepreload"]',
        ),
      ].map(
        (element) =>
          new URL("src" in element ? element.src : element.href).pathname,
      ),
    );
    expect(modules.length).toBeGreaterThan(0);
    for (const module of modules) expect(inHtml).toContain(module);
  });
});
