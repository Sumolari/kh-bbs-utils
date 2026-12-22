import preact from "@astrojs/preact";
import { defineConfig } from "astro/config";
import { modulePreload } from "./integrations/module-preload";
import { shortClassName } from "./integrations/short-class-names";

// A static site: `astro build` writes HTML, CSS, JS and images to dist/. No server runs the app.
export default defineConfig({
  output: "static",
  // /es/terra/inventory.html, as the production web server and e2e/static-server.mts serve it.
  build: { format: "file" },
  integrations: [preact(), modulePreload()],
  // The ClientRouter loads a page when the pointer is on its link or the link has the focus.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  vite: { css: { modules: { generateScopedName: shortClassName } } },
});
