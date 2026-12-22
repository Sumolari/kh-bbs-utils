import type { CommandId } from "@/data/types";
import {
  isLow,
  loadTree,
  onPageLoad,
  perPage,
  subscribeLow,
} from "./page-state";

// The only script that every page load runs for the trees. The tree code and the tree data
// (tree.json) load on the first click on a ▸ button.

const treeTable = () =>
  document.querySelector<HTMLTableElement>("table[data-tree-url]");
const mountedTrees = perPage(() => new Map<HTMLElement, () => void>());

function buttonOf(node: HTMLElement) {
  return node.querySelector<HTMLButtonElement>(
    ":scope > div button[data-tree-toggle]",
  );
}

/** Shows the state of a first-level node for its open state and the low option. */
function paintNode(node: HTMLElement) {
  const button = buttonOf(node);
  const open = button?.getAttribute("aria-expanded") === "true";
  const low = isLow();
  const count = Number(low ? node.dataset.countLow : node.dataset.count);
  const table = treeTable();
  if (button) {
    const template =
      (open ? table?.dataset.collapseLabel : table?.dataset.expandLabel) ?? "";
    button.setAttribute(
      "aria-label",
      template.replace("{{name}}", button.dataset.name ?? ""),
    );
    button.textContent = open ? "▾" : "▸";
    // Without recipes for this low option it keeps its width, as the spacer.
    button.style.visibility = count === 0 ? "hidden" : "";
  }
  const note = node.querySelector<HTMLElement>(":scope > p");
  // The note of the recipes below the low limit: when the node is open, or when it has no other recipes.
  if (note) note.hidden = low || !(open || count === 0);
}

async function mount(node: HTMLElement, button: HTMLButtonElement) {
  const low = isLow();
  const [{ mountRecipeList }, data] = await Promise.all([
    import("./tree-island"),
    loadTree(),
  ]);
  // A second click can close the node before the code arrives.
  if (
    button.getAttribute("aria-expanded") !== "true" ||
    mountedTrees().has(node)
  ) {
    return;
  }
  mountedTrees().set(
    node,
    mountRecipeList(
      node,
      data,
      button.dataset.treeToggle as CommandId,
      (button.dataset.ancestors ?? "").split(" ") as CommandId[],
      low,
    ),
  );
}

function unmount(node: HTMLElement) {
  mountedTrees().get(node)?.();
  mountedTrees().delete(node);
}

function toggle(button: HTMLButtonElement) {
  const node = button.closest("li");
  if (!node) return;
  const open = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(open));
  paintNode(node);
  if (open) void mount(node, button);
  else unmount(node);
}

document.addEventListener("click", (event) => {
  const button = (event.target as Element | null)?.closest(
    "button[data-tree-toggle]",
  );
  if (button instanceof HTMLButtonElement) toggle(button);
});

function paintAll() {
  for (const node of document.querySelectorAll<HTMLElement>("li[data-count]")) {
    paintNode(node);
  }
}

// The static HTML is for the page without ?low=1.
onPageLoad(() => {
  if (isLow()) paintAll();
});

// The open trees show the recipes of the new low option: they render again, and the nodes without
// recipes close.
subscribeLow(() => {
  for (const node of [...mountedTrees().keys()]) {
    unmount(node);
    const button = buttonOf(node);
    const count = Number(isLow() ? node.dataset.countLow : node.dataset.count);
    if (button && count > 0) void mount(node, button);
    else button?.setAttribute("aria-expanded", "false");
  }
  paintAll();
});
