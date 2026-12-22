import { render } from "preact";
import type { CommandId } from "@/data/types";
import { NamesContext, TreeContext, type TreeData } from "../lib/names";
import { paintWithin } from "./inventory-dom";
import { RecipeList } from "./recipe-tree";

/** Shows the recipes of a static tree node. Returns the function that removes them. */
export function mountRecipeList(
  node: HTMLElement,
  tree: TreeData,
  command: CommandId,
  ancestors: CommandId[],
  low: boolean,
) {
  // "display: contents": the list is a child of the node for the layout, as in the Next app.
  const container = document.createElement("div");
  container.style.display = "contents";
  node.append(container);
  // The first render of a new root is synchronous.
  render(
    <NamesContext.Provider value={tree.names}>
      <TreeContext.Provider
        value={{ recipes: tree.recipes, character: tree.character, low }}
      >
        <RecipeList command={command} ancestors={ancestors} />
      </TreeContext.Provider>
    </NamesContext.Provider>,
    container,
  );
  // Before the next paint: the new inventory controls show the saved counts at once.
  paintWithin(container);
  return () => {
    render(null, container);
    container.remove();
  };
}
