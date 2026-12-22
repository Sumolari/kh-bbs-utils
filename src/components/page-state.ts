import type { TreeData } from "../lib/names";

// What the browser scripts of a page share. The ClientRouter (astro:transitions) runs each bundled
// module only once and swaps the <body> on each navigation, so a value of one page is kept for its
// <body> only (perPage), and the setup of a page runs on each "astro:page-load" (onPageLoad).

const pageValues = new WeakMap<object, Map<unknown, unknown>>();
// The static render at build time has no document: it reads the values of this one owner.
const BUILD_OWNER = {};

/** A value that `create` makes once for each page. */
export function perPage<T>(create: () => T): () => T {
  const key = {};
  return () => {
    const owner = typeof document === "undefined" ? BUILD_OWNER : document.body;
    let values = pageValues.get(owner);
    if (!values) {
      values = new Map();
      pageValues.set(owner, values);
    }
    if (!values.has(key)) values.set(key, create());
    return values.get(key) as T;
  };
}

/** Runs `setup` for the first page and for each page that the ClientRouter shows. */
export function onPageLoad(setup: () => void) {
  document.addEventListener("astro:page-load", setup);
}

/** The character of the page, or undefined on a page without a character. */
export function pageCharacter(): string | undefined {
  // The tree components import the browser scripts, so this also runs at build time.
  if (typeof document === "undefined") return undefined;
  return document.documentElement.dataset.character;
}

/** A JSON script of the page, such as the filter options. */
export function pageJson<T>(id: string, fallback: T): T {
  if (typeof document === "undefined") return fallback;
  const text = document.getElementById(id)?.textContent;
  return text ? (JSON.parse(text) as T) : fallback;
}

const trees = new Map<string, Promise<TreeData>>();

/** The tree data of the page (tree.json). Each file loads once. */
export function loadTree(): Promise<TreeData> {
  const url =
    document.querySelector<HTMLElement>("[data-tree-url]")?.dataset.treeUrl ??
    "";
  let tree = trees.get(url);
  if (!tree) {
    tree = fetch(url).then((response) => response.json());
    trees.set(url, tree);
  }
  return tree;
}

// R11: the low option is in the query (?low=1), so a link can share it.
const lowListeners = new Set<(low: boolean) => void>();
let lastLow: boolean | undefined;

export function isLow() {
  if (typeof window === "undefined") return false;
  return new URLSearchParams(window.location.search).get("low") === "1";
}

/** The URL of the page with this value of the low option. */
export function lowUrl(value: boolean) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set("low", "1");
  else url.searchParams.delete("low");
  return url.pathname + url.search + url.hash;
}

/** Tells the listeners when the URL has a new value of the low option. */
export function notifyUrlChange() {
  const low = isLow();
  if (low === lastLow) return;
  lastLow = low;
  for (const listener of lowListeners) listener(low);
}

// The ClientRouter history entry that shows this page (its state has an index and a sequence).
const pageEntry = perPage(() => ({ state: undefined as unknown }));

/**
 * Adds a history entry for a change in this page. The entry has no state, so the ClientRouter does
 * not handle it; the scripts of the page get its popstate.
 */
export function pushInPage(url: string) {
  if (window.history.state !== null) pageEntry().state ??= window.history.state;
  window.history.pushState(null, "", url);
}

/** True when a history state is an entry of this page: an in-page change or the page itself. */
export function isPageEntry(state: unknown) {
  if (state === null) return true;
  const own = pageEntry().state;
  if (typeof state !== "object" || typeof own !== "object" || own === null)
    return false;
  const { index, sequence } = state as Record<string, unknown>;
  const ownState = own as Record<string, unknown>;
  return index === ownState.index && sequence === ownState.sequence;
}

export function setLow(value: boolean) {
  if (value === isLow()) return;
  pushInPage(lowUrl(value));
  notifyUrlChange();
  window.dispatchEvent(new Event("kh:url-change"));
}

export function subscribeLow(listener: (low: boolean) => void) {
  lowListeners.add(listener);
  return () => {
    lowListeners.delete(listener);
  };
}

if (typeof window !== "undefined") {
  lastLow = isLow();
  document.addEventListener("astro:page-load", notifyUrlChange);
}
