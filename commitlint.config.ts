import type { UserConfig } from "@commitlint/types";

// Commit messages must follow Conventional Commits (https://www.conventionalcommits.org).
const config: UserConfig = {
  extends: ["@commitlint/config-conventional"],
};

export default config;
