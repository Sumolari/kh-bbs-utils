import { THEME_STORAGE_KEY } from "@/inline-scripts";
import { onPageLoad } from "./page-state";

// The theme radios of src/layouts/Base.astro. localStorage is the source of truth: a ClientRouter
// navigation replaces the attributes of <html> with the ones of the static page.

type Theme = "system" | "light" | "dark";

function savedTheme(): Theme {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") delete root.dataset.theme;
  else root.dataset.theme = theme;
}

function checkRadio(theme: Theme) {
  const radio = document.querySelector<HTMLInputElement>(
    `[data-theme-switch] input[value="${theme}"]`,
  );
  if (radio) radio.checked = true;
}

document.addEventListener("astro:after-swap", () => applyTheme(savedTheme()));
onPageLoad(() => checkRadio(savedTheme()));

document.addEventListener("change", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  if (!input.closest("[data-theme-switch]")) return;
  const theme = input.value as Theme;
  try {
    if (theme === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private mode or a full storage: the theme applies to this page only.
  }
  applyTheme(theme);
});

window.addEventListener("storage", (event) => {
  if (event.key !== THEME_STORAGE_KEY) return;
  applyTheme(savedTheme());
  checkRadio(savedTheme());
});
