# The type check, the build and the end-to-end tests, for lint-staged (lint-staged.config.mts).
# lint-staged shows the output of a task only after the task ends. When there is a terminal, this
# script writes to it directly, so the output shows while the steps run.
if (: >/dev/tty) 2>/dev/null; then exec >/dev/tty 2>&1; fi
set -e
for step in "astro sync" "tsc --noEmit" "astro build" "playwright test --pass-with-no-tests"; do
  printf '\n\033[1m▶ %s\033[0m\n' "$step"
  $step
done
