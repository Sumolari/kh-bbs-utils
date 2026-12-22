import type { APIRoute } from "astro";
import { ALL_CHARACTER_IDS, type CharacterId } from "@/data/types";
import { LANGUAGES, type Language, treeData } from "../../../lib/build-data";

// A static file for each language and character (/en/terra/tree.json): the data of the recipe
// trees and of the meld dialog, loaded on demand.

export function getStaticPaths() {
  return LANGUAGES.flatMap((lang) =>
    ALL_CHARACTER_IDS.map((character) => ({ params: { lang, character } })),
  );
}

export const GET: APIRoute = async ({ params }) =>
  new Response(
    JSON.stringify(
      await treeData(params.lang as Language, params.character as CharacterId),
    ),
    { headers: { "Content-Type": "application/json" } },
  );
