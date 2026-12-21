# Birth by Sleep melding utility

A web tool for command melding in Kingdom Hearts Birth by Sleep. It shows all meld recipes and crystal abilities, and the recipes of each character. It has two languages: Spanish (`es`, default) and English (`en`). The URL starts with the language, then the optional character and tab, for example `/es/terra/inventory`. The low-percentage option is in the query (`?low=1`). A URL without a language goes to the language of the browser. Old links with the character and the tab in the query (`/es?character=terra&tab=inventory`) go to the new path in the browser.

The app uses [Next.js](https://nextjs.org) 16 (App Router), React 19 with the React Compiler, and i18next.

## Start the app

Use `nix develop` to get Node.js and pnpm (see "Tests"), or install Node.js 22 and pnpm 12 yourself. Then:

```bash
pnpm install
pnpm dev     # dev server on http://localhost:3000
pnpm build   # static site in out/, with each width of each image
pnpm start   # serves out/ on http://localhost:3010
```

## Project files

- `src/app/[lang]/`: the page and its layout. The build writes one HTML file for each language, character and tab.
- `scripts/image-variants.mts`: after `next build`, writes each image in each width of `images.imageSizes` and `images.deviceSizes`, for example `aqua.<hash>.32w.png`. It does not make an image larger than the original. `src/image-loader.ts` gives these files to `next/image`, so the browser selects the smallest file that is large enough. `next dev` sends the original files.
- `release.json`: the redirect rules for the web server: a URL without a language goes to the language of the browser.
- `src/app/meld/`: the melding views. `src/app/ui/`: the common controls.
- `src/data/`: the meld data. `src/data/meld-conflicts.ts` records where the data sources do not agree.
- `docs/ui-requirements.md`: the UI requirements and the log of the decisions.

## Tests

The end-to-end tests use [Playwright](https://playwright.dev). They use the static build on port 3010: `pnpm test:e2e` runs `pnpm build`, then Playwright serves `out/` with `e2e/static-server.mjs`. The test server works like the production web server: it serves the file of the path or the path with `.html`. A dev server on port 3000 can run at the same time. The production pages render about 2 times faster than the dev pages.

The browser always runs in Linux, in the official Playwright image (`mcr.microsoft.com/playwright:v<version>-noble`, at the version of `@playwright/test`). Thus the screenshots are the same on a Mac and in CI. Next.js and the test runner stay on your computer. Playwright starts the container before the tests and stops it after them (`e2e/linux-browser.ts`).

You need one container runtime. The tests use the first one that they find. On macOS, the order is `container` (Apple), `podman`, then `docker`: Apple container runs each container in its own virtual machine, so other containers in a shared Podman machine do not slow the tests down. On Linux, the order is `podman`, `docker`, then `container`. To select one, set `PLAYWRIGHT_CONTAINER_RUNTIME`, for example `PLAYWRIGHT_CONTAINER_RUNTIME=docker pnpm test:e2e`. All runtimes give the same pixels. The image is about 1 GB: the first run downloads it.

- **Nix (recommended):** `nix develop` supplies Node.js, pnpm and Podman.
  - macOS: Podman runs the containers in a virtual machine. If there is no machine, the tests make one with 6 GiB of memory (`podman machine init`). If the machine is stopped, the tests start it. The tests do not stop it. After a flake update and `nix-collect-garbage`, the machine can stop working, because its configuration keeps Nix store paths: then do `podman machine rm` and run the tests again.
  - Linux: rootless Podman needs two things that Nix cannot supply. Install them one time:
    1. `newuidmap` and `newgidmap` (package `uidmap` on Debian and Ubuntu, `shadow-utils` on Fedora).
    2. Lines for your user in `/etc/subuid` and `/etc/subgid`. Most distributions add them when they create the user. If they are missing: `sudo usermod --add-subuids 100000-165535 --add-subgids 100000-165535 $USER`.
       If there is no `/etc/containers/policy.json`, `nix develop` writes `~/.config/containers/policy.json`, which accepts all images. On NixOS, set `virtualisation.podman.enable = true` instead.
- **Without Nix:** install Podman, Docker (your user must be able to run `docker` without `sudo`), or on macOS [Apple container](https://github.com/apple/container) (`brew install container`). Apple container starts its service and installs its Linux kernel on the first run.
- The screenshots are for arm64 (Apple silicon Macs and the CI runner). On an x86_64 computer, a small number of pixels can be different.

```bash
pnpm test:e2e                     # all tests
pnpm test:e2e:update              # make the screenshots again after a design change
pnpm exec playwright show-report  # see the results and the screenshot differences
```

- `e2e/meld.spec.ts`: keyboard, focus and flow tests.
- `e2e/visual.spec.ts`: one screenshot of each page, in the dark and light themes. The reference screenshots are in `e2e/visual.spec.ts-snapshots/`. A test fails when one pixel changes. All text uses Liberation Sans, a font of the image (`e2e/screenshot.css`), not the fonts of your system.
- `e2e/a11y.spec.ts`: axe-core WCAG 2.2 AA checks on the same pages.
- `e2e/pages.ts`: the list of pages and the steps to open each one.

## Pre-commit checks

A git `pre-commit` hook (`.husky/pre-commit`) runs these steps before each commit. The commit stops at the first step that fails.

1. `svgo`: optimizes the staged SVG files and stages them again. It stages the full file, so it also stages the changes in an SVG file that you did not stage.
2. `biome check --staged`: lint, format and import order of the staged files. It does not change files: run `pnpm format` to fix the format.
3. `next typegen`, then `tsc --noEmit` (as `pnpm typecheck`): type check of the whole project.
4. `next build` and `node scripts/image-variants.mts` (as `pnpm build`), then `playwright test`: all end-to-end tests, on the production build (see "Tests"). This step takes about 3 minutes.

To skip the hooks once, for example for a work-in-progress commit, use `git commit --no-verify`.

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs these jobs for each push to a branch and for each pull request from a fork. A pull request from a branch of this repository gets the checks of the push run, so CI does not run twice for the same commit:

- **Verify actions.lock**: the workflow dependency lockfile is complete, and no locked tag moved.
- **Lint and format**: `biome ci` and a check that svgo does not change the SVG files.
- **Type check**: `pnpm typecheck`.
- **Build and end-to-end tests**: on an arm64 runner (`ubuntu-24.04-arm`), `pnpm build`, then all Playwright tests on the static build, with the same Linux browser container as on a Mac (Docker, without Nix). The screenshots must match the reference screenshots. When a test fails, the report is an artifact of the run.

Each action uses an exact version tag. `.github/workflows/actions.lock` locks each action to a commit. The repository has the "Require lockfile" policy (Settings → Actions → Policies): GitHub does not run a workflow that is not in the lockfile. After you add or change an action or a workflow, run `gh actions-lock` (install it with `gh extension install github/gh-actions-lock`) and commit the lockfile in the same commit. Dependabot (`.github/dependabot.yml`) updates the actions and the lockfile each week.

## Commit messages

Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org), for example `feat(meld): add the acknowledgements tab`. A git `commit-msg` hook checks each message with [commitlint](https://commitlint.js.org) (`commitlint.config.ts`). [husky](https://typicode.github.io/husky) installs the hook (`.husky/commit-msg`) when you run `pnpm install`. These tools are dev dependencies in `package.json`.

## License

MIT. See `LICENSE`.
