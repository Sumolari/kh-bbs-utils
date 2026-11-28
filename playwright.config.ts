import { defineConfig, devices } from "@playwright/test";

// PORT=3001 tests another server, for example `pnpm build && pnpm start -p 3001`.
const PORT = Number(process.env.PORT ?? 3000);

export default defineConfig({
  testDir: "./e2e",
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
    trace: "retain-on-failure",
  },
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.01,
      stylePath: "./e2e/screenshot.css",
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // node_modules/.bin is on the PATH of the test runner; next dev uses the PORT variable.
    command: "next dev",
    url: `http://localhost:${PORT}/es`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
