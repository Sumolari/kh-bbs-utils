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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
