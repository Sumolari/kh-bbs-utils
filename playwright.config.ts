import { defineConfig, devices } from "@playwright/test";
import { LINUX_BROWSER_PORT } from "./e2e/linux-browser";

// Not 3000: a dev server that runs there must not be reused. PORT=3001 tests another server, for
// example `pnpm build && pnpm start -p 3001`.
const PORT = Number(process.env.PORT ?? 3010);

export default defineConfig({
  testDir: "./e2e",
  // Starts Chromium in a Linux container (see e2e/linux-browser.ts) and stops it after the tests.
  globalSetup: "./e2e/linux-browser.ts",
  // All reference screenshots come from the same Linux browser, so the names have no platform.
  snapshotPathTemplate: "{testDir}/{testFilePath}-snapshots/{arg}{ext}",
  timeout: 60_000,
  fullyParallel: true,
  // More parallel browsers than this compete for the CPU: 3 or 4 workers ran the suite in 34 s on 10 cores, 5 workers in 83 s.
  workers: "30%",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "es-ES",
    // A trace saves the DOM at each action; with the recipe table, that doubles the test time. CI
    // runs a failed test again with a trace. Locally: `playwright test --trace on`.
    trace: "on-first-retry",
    connectOptions: {
      wsEndpoint: `ws://127.0.0.1:${LINUX_BROWSER_PORT}/`,
      exposeNetwork: "<loopback>",
    },
  },
  expect: {
    // The Mac and CI use the same browser image and architecture: any changed pixel is a failure.
    // The default threshold (0.2) accepts small color changes. The page fonts are not in the image,
    // so screenshot.css selects one that is.
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      threshold: 0,
      stylePath: "./e2e/screenshot.css",
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // A path, not "pnpm start": pnpm or node_modules/.bin may not be on the PATH.
    // The production build: the pages render about 2× faster than with the dev server.
    // `pnpm build` (or `pnpm test:e2e`) must run first.
    command: "node_modules/.bin/next start",
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}/es`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
