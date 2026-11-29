This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Tests

The end-to-end tests use [Playwright](https://playwright.dev). They use the dev server on port 3000. If the server does not run, Playwright starts it.

The browser always runs in Linux, in the official Playwright image (`mcr.microsoft.com/playwright:v<version>-noble`, at the version of `@playwright/test`). Thus the screenshots are the same on a Mac and in CI. Next.js and the test runner stay on your computer. Playwright starts the container before the tests and stops it after them (`e2e/linux-browser.ts`).

You need one container runtime. The tests use the first one that they find: `podman`, `docker`, then `container` (Apple). To select one, set `PLAYWRIGHT_CONTAINER_RUNTIME`, for example `PLAYWRIGHT_CONTAINER_RUNTIME=docker pnpm test:e2e`. All runtimes give the same pixels. The image is about 1 GB: the first run downloads it.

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
3. `tsc --noEmit` (`pnpm typecheck`): type check of the whole project.
4. `playwright test` (`pnpm test:e2e`): all end-to-end tests, on the dev server on port 3000 (see "Tests"). This step takes about a minute.

To skip the hooks once, for example for a work-in-progress commit, use `git commit --no-verify`.

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs these jobs for each push to a branch and for each pull request from a fork. A pull request from a branch of this repository gets the checks of the push run, so CI does not run twice for the same commit:

- **Verify actions.lock**: the workflow dependency lockfile is complete, and no locked tag moved.
- **Lint and format**: `biome ci` and a check that svgo does not change the SVG files.
- **Type check**: `pnpm typecheck`.
- **Build and end-to-end tests**: on an arm64 runner (`ubuntu-24.04-arm`), `pnpm build`, then all Playwright tests on the production server, with the same Linux browser container as on a Mac (Docker, without Nix). The screenshots must match the reference screenshots. When a test fails, the report is an artifact of the run.

Each action uses an exact version tag. `.github/workflows/actions.lock` locks each action to a commit. The repository has the "Require lockfile" policy (Settings → Actions → Policies): GitHub does not run a workflow that is not in the lockfile. After you add or change an action or a workflow, run `gh actions-lock` (install it with `gh extension install github/gh-actions-lock`) and commit the lockfile in the same commit. Dependabot (`.github/dependabot.yml`) updates the actions and the lockfile each week.

## Commit messages

Commit messages must follow [Conventional Commits](https://www.conventionalcommits.org), for example `feat(meld): add the acknowledgements tab`. A git `commit-msg` hook checks each message with [commitlint](https://commitlint.js.org) (`commitlint.config.ts`). [husky](https://typicode.github.io/husky) installs the hook (`.husky/commit-msg`) when you run `pnpm install`. These tools are dev dependencies in `package.json`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
