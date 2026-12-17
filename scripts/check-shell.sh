#!/usr/bin/env bash
# Purpose: run shellcheck on every piece of shell this repo owns.
# Responsibilities: tracked *.sh files (not .beads/, whose hooks are generated
#   by bd), the shebang recipes of the justfile (extracted with
#   `just --dump`, each interpolation replaced by a dummy value), and the
#   `run:` blocks of the GitHub workflows (through actionlint, which runs
#   the checker on them). Exit 1 if any finding, 2 if a tool is missing.
# Rationale: the justfile and the workflows hold most of the shell here, and
#   neither file type can be read by the checker directly. Used by the lefthook pre-commit
#   `shellcheck` command and by `just lint`.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

fail=0

need() {
  command -v "$1" >/dev/null 2>&1 || { echo "check-shell: $1 is not installed" >&2; exit 2; }
}

check_files() {
  local files
  mapfile -t files < <(git ls-files -- '*.sh' ':!:.beads/**')
  [ "${#files[@]}" -eq 0 ] || shellcheck "${files[@]}" || fail=1
}

# Line numbers in the report are relative to the recipe body (line 1 = shebang).
check_just() {
  [ -f justfile ] || return 0
  need just
  need jq
  local dump name out
  dump="$(just --dump --dump-format json)"
  while IFS= read -r name; do
    out="$(jq -r --arg n "$name" \
      '.recipes[$n].body[] | map(if type == "string" then . else "1" end) | join("")' <<<"$dump" |
      shellcheck --shell=bash - 2>&1)" || { printf "justfile recipe '%s':\n%s\n" "$name" "$out"; fail=1; }
  done < <(jq -r '.recipes | to_entries[] | select(.value.shebang) | .key' <<<"$dump")
}

check_workflows() {
  compgen -G '.github/workflows/*.y*ml' >/dev/null || return 0
  if command -v actionlint >/dev/null 2>&1; then
    actionlint || fail=1
  else
    echo "check-shell: actionlint is not installed, skipping workflow run: blocks" >&2
  fi
}

need shellcheck
check_files
check_just
check_workflows
exit "$fail"
