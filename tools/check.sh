#!/usr/bin/env bash
# Dependency-free checks, shared by local development, CI and GitHub Pages.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
test -f dist/index.html
test -f test.mjs

# No build tool or dependencies. Check every source and test script.
while IFS= read -r -d '' script; do
  node --check "$script"
done < <(find . -type d \( -name .git -o -name node_modules \) -prune -o \
    -type f \( -name '*.mjs' -o -name '*.js' \) -print0)

# Include any roadmap test regardless of its directory, without relying on a
# wildcard that expands to a literal when no additional tests exist.
tests=(test.mjs)
while IFS= read -r -d '' script; do
  tests+=("$script")
done < <(find . -type d \( -name .git -o -name node_modules \) -prune -o \
    -type f -name '*-roadmap.test.mjs' -print0)

node --test "${tests[@]}"
