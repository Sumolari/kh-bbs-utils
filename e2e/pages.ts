import type { Page } from "@playwright/test";
import { waitForImages } from "./helpers";

export interface AppPage {
  name: string;
  fullPage: boolean;
  open: (page: Page) => Promise<void>;
}

export const APP_PAGES: AppPage[] = [
  {
    name: "credits",
    fullPage: true,
    open: async (page) => {
      await page.goto("/es?tab=credits");
      await page.getByText("Jaeguer").waitFor();
    },
  },
  {
    name: "inventory",
    fullPage: true,
    open: async (page) => {
      await page.goto("/es?character=terra&tab=inventory");
      await page.getByText("Cristales").first().waitFor();
    },
  },
  {
    // The table has all recipes: the viewport is enough to check the design.
    name: "all-recipes",
    fullPage: false,
    open: async (page) => {
      await page.goto("/es?character=terra&tab=all");
      await page.getByRole("table").waitFor();
    },
  },
  {
    name: "all-recipes-no-character",
    fullPage: false,
    open: async (page) => {
      await page.goto("/es?tab=all");
      await page.getByRole("table").waitFor();
    },
  },
  {
    name: "all-recipes-filter-open",
    fullPage: false,
    open: async (page) => {
      await page.goto("/es?tab=all");
      await page.getByRole("table").waitFor();
      await page.getByRole("button", { name: /^Filtrar Habilidades/ }).click();
      await page
        .getByRole("searchbox", { name: "Buscar en Habilidades" })
        .fill("vez");
    },
  },
];

export async function openForCapture(page: Page, appPage: AppPage) {
  await appPage.open(page);
  await waitForImages(page);
}
