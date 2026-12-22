// Each command runs when at least one staged file matches its glob. A function runs one time,
// without the file names. The pre-commit hook hides all changes that are not staged, so the
// build and the tests check only what the commit contains. CI runs all checks on each push.
const checkSite = () => "sh .husky/check-site.sh";

export default {
  "*.svg": "svgo --quiet",
  "!(*.svg)":
    "biome check --no-errors-on-unmatched --files-ignore-unknown=true",
  // A new Biome rule must also hold for the files that are not staged.
  "biome.json": () => "biome check",
  // The site, the tests and the files that change how they build or run.
  "{src/**,e2e/**,public/**,integrations/**,*.config.{ts,mts},tsconfig.json,package.json,pnpm-lock.yaml,pnpm-workspace.yaml,flake.{nix,lock},.node-version,.husky/**}":
    checkSite,
};
