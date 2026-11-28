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

## Pre-commit checks

A git `pre-commit` hook (`.husky/pre-commit`) runs these steps before each commit. The commit stops at the first step that fails.

1. `svgo`: optimizes the staged SVG files and stages them again. It stages the full file, so it also stages the changes in an SVG file that you did not stage.
2. `biome check --staged`: lint, format and import order of the staged files. It does not change files: run `pnpm format` to fix the format.
3. `tsc --noEmit` (`pnpm typecheck`): type check of the whole project.
4. `playwright test` (`pnpm test:e2e`): all end-to-end tests, on the dev server on port 3000. This step takes about a minute.

To skip the hooks once, for example for a work-in-progress commit, use `git commit --no-verify`.

## Continuous integration

GitHub Actions (`.github/workflows/ci.yml`) runs these jobs for each push to a branch and for each pull request from a fork. A pull request from a branch of this repository gets the checks of the push run, so CI does not run twice for the same commit:

- **Verify actions.lock**: the workflow dependency lockfile is complete, and no locked tag moved.
- **Lint and format**: `biome ci` and a check that svgo does not change the SVG files.
- **Type check**: `pnpm typecheck`.
- **Build and end-to-end tests**: `pnpm build`, then all Playwright tests on the production server. The screenshot comparisons are skipped, because the reference screenshots are for macOS only. When a test fails, the report is an artifact of the run.

Each action uses an exact version tag. `.github/workflows/actions.lock` locks each action to a commit. The repository has the "Require lockfile" policy (Settings → Actions → Policies): GitHub does not run a workflow that is not in the lockfile. After you add or change an action or a workflow, run `gh actions-lock` (install it with `gh extension install github/gh-actions-lock`) and commit the lockfile in the same commit. Dependabot (`.github/dependabot.yml`) updates the actions and the lockfile each week.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
