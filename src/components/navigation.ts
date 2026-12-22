import { navigate } from "astro:transitions/client";
import {
  characterHref,
  type NavState,
  navHref,
  shownTab,
  TABS,
  type Tab,
} from "@/lib/nav-url";
import {
  isPageEntry,
  notifyUrlChange,
  onPageLoad,
  perPage,
  pushInPage,
} from "./page-state";

// The navigation of src/components/MeldPage.astro. Each control is a link, so all of it works
// without JavaScript. With JavaScript:
// - The links keep the query (?low=1) and follow the URL after an in-page change.
// - Each page has the panels of all its tabs: a tab switches the panel in the page.
// - The pages of one character (or of no character) differ only in the selected tab. Thus the
//   ClientRouter always loads the page without a tab, and this script selects the tab before
//   the swap. When the page is ready, the files of the other characters load in the background.
// - The loaded files stay in memory, not only in the HTTP cache: the server sends no cache headers
//   for HTML. The ClientRouter reads a file from memory through a blob: URL, so its own loader
//   still parses the page and loads its styles.
// - The character radios and the tabs follow the WAI-ARIA keyboard patterns (roving tabindex).
// - After a ClientRouter navigation, the focus goes back to the control that started it.

const currentUrl = () => new URL(window.location.href);

function urlState(url = currentUrl()): NavState {
  const [, lang = "", ...segments] = url.pathname.split("/");
  const characters = characterLinks().map((link) => link.dataset.character);
  const character = characters.find((id) => id === segments[0]);
  const tabSegment = character ? segments[1] : segments[0];
  return {
    lang,
    character,
    tab: TABS.find((tab) => tab === tabSegment),
    low: url.searchParams.get("low") === "1",
  };
}

/** The file of all pages that differ only in the tab and the query. */
function pageFile(href: string) {
  const url = new URL(href, window.location.href);
  if (url.origin !== window.location.origin) return undefined;
  const { lang, character } = urlState(url);
  if (!lang) return undefined;
  return new URL(navHref({ lang, character, tab: undefined, low: false }), url);
}

const characterLinks = (root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLAnchorElement>('a[data-nav="character"]'),
];
const tabLinks = (root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLAnchorElement>('[role="tablist"] [role="tab"]'),
];
const panelOf = (tab: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[role="tabpanel"][data-panel="${tab}"]`);
const isDisabled = (link: HTMLElement) =>
  link.getAttribute("aria-disabled") === "true";

// Until the page is ready, each tab and each character is in the Tab order.
const roving = perPage(() => ({ on: false }));

/** Updates the links, the tabs and the panels for the URL, in this page or in the next page. */
function syncWithUrl(root: Document = document, url = currentUrl()) {
  const state = urlState(url);
  const rove = root === document && roving().on;
  for (const link of root.querySelectorAll<HTMLAnchorElement>(
    'a[data-nav="language"]',
  )) {
    link.href = navHref({ ...state, lang: link.dataset.language ?? "" });
  }
  for (const link of characterLinks(root)) {
    link.href = characterHref(state, link.dataset.character ?? "");
  }
  const selected = shownTab(state);
  for (const link of tabLinks(root)) {
    const tab = link.dataset.tab as Tab;
    if (!isDisabled(link)) link.href = navHref({ ...state, tab });
    const isSelected = tab === selected;
    link.setAttribute("aria-selected", String(isSelected));
    if (rove) link.tabIndex = isSelected ? 0 : -1;
    const panel = panelOf(tab, root);
    if (panel) {
      panel.hidden = !isSelected;
      // A hidden panel keeps its box (tabs.module.css): inert takes it out of the Tab order and
      // the accessibility tree.
      panel.inert = !isSelected;
    }
  }
  if (rove) {
    const focusable = state.character ?? characterLinks()[0]?.dataset.character;
    for (const link of characterLinks()) {
      link.tabIndex = link.dataset.character === focusable ? 0 : -1;
    }
  }
}

/** The page is ready when the islands have hydrated and the saved views are on the page. */
function whenReady(callback: () => void) {
  const body = document.body;
  const check = () => {
    if (document.body !== body) return;
    const waiting =
      document.querySelector("astro-island[ssr]") ||
      document.querySelector("[data-needs-ready]:not([data-ready])");
    if (waiting) requestAnimationFrame(check);
    else callback();
  };
  check();
}

function moveFocus(links: HTMLAnchorElement[], from: number, key: string) {
  const count = links.length;
  const index = {
    ArrowRight: (from + 1) % count,
    ArrowDown: (from + 1) % count,
    ArrowLeft: (from - 1 + count) % count,
    ArrowUp: (from - 1 + count) % count,
    Home: 0,
    End: count - 1,
  }[key];
  return index === undefined ? undefined : links[index];
}

function onKeyDown(event: KeyboardEvent) {
  const target = event.target;
  if (!(target instanceof HTMLAnchorElement)) return;
  if (target.dataset.nav === "character") {
    if (event.key === " ") {
      // A link does not open with Space: the radio opens on keyup, once, as a native radio.
      event.preventDefault();
      return;
    }
    if (event.key === "Home" || event.key === "End") return;
    const links = characterLinks();
    const next = moveFocus(links, links.indexOf(target), event.key);
    if (!next) return;
    event.preventDefault();
    next.focus();
    next.click();
    return;
  }
  if (target.getAttribute("role") === "tab") {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") return;
    const links = tabLinks();
    const next = moveFocus(links, links.indexOf(target), event.key);
    if (!next) return;
    event.preventDefault();
    // A disabled tab gets the focus, so screen readers read why, but it does not open.
    next.focus();
    if (!isDisabled(next)) next.click();
  }
}

function onKeyUp(event: KeyboardEvent) {
  const target = event.target;
  if (
    event.key === " " &&
    target instanceof HTMLAnchorElement &&
    target.dataset.nav === "character"
  ) {
    target.click();
  }
}

/** A tab whose panel is in the page opens without a navigation. */
function onTabClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
    '[role="tablist"] [role="tab"]',
  );
  if (!link) return;
  if (isDisabled(link)) {
    event.preventDefault();
    return;
  }
  if (!panelOf(link.dataset.tab ?? "")) return;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  // A ClientRouter navigation would replace this page later: the ClientRouter stops it and opens this tab.
  if (navigating) return;
  // Before the ClientRouter sees the click: it gets the clicks on the document.
  event.preventDefault();
  event.stopPropagation();
  if (link.href !== window.location.href) pushInPage(link.href);
  syncWithUrl();
  window.dispatchEvent(new Event("kh:url-change"));
}

/** The URL of an old link with the view in the query, such as /es?character=terra&tab=inventory. */
function legacyUrl(): string | undefined {
  const params = new URLSearchParams(window.location.search);
  const [, lang = "", ...segments] = window.location.pathname.split("/");
  if (segments.some(Boolean)) return undefined;
  if (!params.has("character") && !params.has("tab")) return undefined;
  const character = characterLinks()
    .map((link) => link.dataset.character)
    .find((id) => id === params.get("character"));
  const tab = TABS.find((id) => id === params.get("tab"));
  return navHref({
    lang,
    character,
    tab: tab === "inventory" && !character ? undefined : tab,
    low: params.get("low") === "1",
  });
}

// The id of the control that started a ClientRouter navigation, to focus it on the new page.
let focusAfterSwap: string | undefined;
let navigating = false;

document.addEventListener("astro:before-preparation", (event) => {
  navigating = true;
  const source = event.sourceElement ?? document.activeElement;
  focusAfterSwap =
    source instanceof HTMLElement && source.dataset.keepFocus !== undefined
      ? source.id
      : undefined;
  // Load the file of the page without a tab. The URL in the address bar stays the URL of the link.
  const file = pageFile(event.to.href);
  if (!file) return;
  const load = event.loader;
  event.loader = async () => {
    const to = event.to;
    const html = await loadedFiles.get(file.href)?.catch(() => undefined);
    const blob =
      html === undefined
        ? undefined
        : URL.createObjectURL(new Blob([html], { type: "text/html" }));
    event.to = blob ? new URL(blob) : file;
    try {
      await load();
    } finally {
      event.to = to;
      if (blob) URL.revokeObjectURL(blob);
    }
  };
});

document.addEventListener("astro:before-swap", (event) => {
  if (pageFile(event.to.href)) syncWithUrl(event.newDocument, event.to);
});

// The text of each loaded file, for the session.
const loadedFiles = new Map<string, Promise<string>>();

/** Loads a file in the background, except with data saver or a slow connection. */
function prefetch(file: URL) {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (connection?.saveData || connection?.effectiveType?.endsWith("2g")) {
    return;
  }
  if (loadedFiles.has(file.href)) return;
  const text = fetch(file, { priority: "low" }).then((response) =>
    response.ok ? response.text() : Promise.reject(new Error(file.href)),
  );
  loadedFiles.set(file.href, text);
  // A failed file loads again at the next try.
  text.catch(() => loadedFiles.delete(file.href));
}

/** Loads the files of the other characters (and of no character). */
function prefetchPages() {
  for (const link of characterLinks()) {
    const file = pageFile(link.href);
    if (file) prefetch(file);
  }
}

function onLanguageHover(event: Event) {
  const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
    'a[data-nav="language"]',
  );
  const file = link && pageFile(link.href);
  if (file && file.pathname !== pageFile(window.location.href)?.pathname) {
    prefetch(file);
  }
}

document.addEventListener("astro:after-swap", () => {
  navigating = false;
  if (!focusAfterSwap) return;
  document.getElementById(focusAfterSwap)?.focus({ preventScroll: true });
  focusAfterSwap = undefined;
});

onPageLoad(() => {
  const legacy = legacyUrl();
  if (legacy) {
    void navigate(legacy, { history: "replace" });
    return;
  }
  syncWithUrl();
  for (const link of tabLinks()) {
    if (panelOf(link.dataset.tab ?? "") || isDisabled(link)) {
      link.addEventListener("click", onTabClick);
    }
  }
  whenReady(() => {
    roving().on = true;
    syncWithUrl();
    prefetchPages();
  });
});

declare global {
  interface Window {
    // Set by POPSTATE_SCRIPT in src/inline-scripts.ts. True: the ClientRouter must not handle the event.
    khPopstateHook: (event: PopStateEvent) => boolean;
  }
}

window.khPopstateHook = (event) => {
  if (!isPageEntry(event.state)) return false;
  syncWithUrl();
  notifyUrlChange();
  return event.state !== null;
};
window.addEventListener("kh:url-change", () => syncWithUrl());
document.addEventListener("pointerover", onLanguageHover);
document.addEventListener("focusin", onLanguageHover);
document.addEventListener("keydown", onKeyDown);
document.addEventListener("keyup", onKeyUp);
