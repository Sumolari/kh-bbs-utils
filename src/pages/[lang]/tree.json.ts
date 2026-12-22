import type { APIRoute } from "astro";
import { LANGUAGES, type Language, treeData } from "../../lib/build-data";

// A static file for each language (/en/tree.json): the data of the recipe trees, loaded on demand.

export function getStaticPaths() {
  return LANGUAGES.map((lang) => ({ params: { lang } }));
}

export const GET: APIRoute = async ({ params }) =>
  new Response(JSON.stringify(await treeData(params.lang as Language)), {
    headers: { "Content-Type": "application/json" },
  });
