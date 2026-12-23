#!/usr/bin/env bash
# Waits for "Tests green" on each pull request, all at once, then merges them in the order given.
# Usage: bash scripts/merge_when_green.sh <epic pr> <back pr> <front pr>
# Merges nothing unless all are green, only merges the commits that were tested, and stops at the first failure.
# A pull request already merged is skipped, so the same command resumes an interrupted run.
set -euo pipefail

view() { gh pr view "$1" --json "$2" --jq ".$2"; }

wait_green() { # <pr> <sha>
  local result
  for _ in $(seq 1 300); do
    result=$(gh api "repos/{owner}/{repo}/commits/$2/check-runs?check_name=Tests%20green" \
      --jq '.check_runs[0].conclusion // empty' 2>/dev/null) || result=""
    if [ -n "$result" ]; then
      echo "#$1 ${2::7} Tests green: $result ($(date +%T))"
      [ "$result" = success ]; return
    fi
    sleep 3
  done
  echo "#$1 ${2::7} Tests green: nothing after 15 minutes"; return 1
}

merge() { # <pr> <sha>
  local state="" head=""
  # GitHub needs a moment to see the last push, and to recompute "mergeable" after the previous merge.
  for _ in $(seq 1 20); do
    head=$(view "$1" headRefOid); state=$(view "$1" mergeable)
    if [ "$head" = "$2" ] && [ "$state" != UNKNOWN ]; then break; fi
    sleep 2
  done
  if [ "$head" != "$2" ]; then echo "#$1 has a newer commit, not tested here: ${head::7}"; return 1; fi
  if [ "$state" != MERGEABLE ]; then echo "#$1 is not mergeable: $state"; return 1; fi
  gh pr merge "$1" --merge --match-head-commit "$2" || return 1
  [ "$(view "$1" state)" = MERGED ] || { echo "#$1 did not merge"; return 1; }
  echo "#$1 merged $(date +%T): $(gh pr view "$1" --json mergeCommit --jq .mergeCommit.oid)"
}

todo=() shas=() pids=()
for pr in "$@"; do
  state=$(view "$pr" state)
  if [ "$state" = MERGED ]; then echo "#$pr already merged"; continue; fi
  if [ "$state" != OPEN ]; then echo "#$pr is $state"; exit 1; fi
  # The branch itself: right after a push, the pull request can still show the previous commit.
  sha=$(git ls-remote origin "refs/heads/$(view "$pr" headRefName)" | cut -f1)
  [ -n "$sha" ] || { echo "#$pr: branch not found on origin"; exit 1; }
  todo+=("$pr"); shas+=("$sha")
done
[ ${#todo[@]} -gt 0 ] || exit 0

for i in "${!todo[@]}"; do wait_green "${todo[$i]}" "${shas[$i]}" & pids+=($!); done
green=yes
for pid in "${pids[@]}"; do wait "$pid" || green=no; done
[ "$green" = yes ] || { echo "Nothing merged."; exit 1; }

for i in "${!todo[@]}"; do merge "${todo[$i]}" "${shas[$i]}" || { echo "Stopped at #${todo[$i]}."; exit 1; }; done
