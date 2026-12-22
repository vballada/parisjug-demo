#!/usr/bin/env bash
# Git range of the commits a deploy delivers, for jira_deployed.py --range.
#
# Usage: scripts/deploy_range.sh <app-url> <before-sha> <deployed-sha>   → prints "range=<from>..<deployed-sha>"
# <from> is the commit live before this deploy, so that a deploy cancelled by a newer merge
# (cancel-in-progress) still gets its stories moved to Done by the next one. Sources, in order:
#   1. GitHub: the commit of the last successful deployment to the "production" environment
#      (needs GH_TOKEN with deployments: read, and GITHUB_REPOSITORY). Does not depend on Render being awake.
#   2. The app: $APP_URL/actuator/info deploy.commit (Render's free tier may be asleep: 20 s timeout).
#   3. <before-sha> (github.event.before), then the deployed commit alone.
# A candidate is used only if it is in the history, an ancestor of the deployed commit, and not that commit.
set -uo pipefail
url=${1%/}; before=$2; sha=$3

usable() {  # $1 = candidate, $2 = its source; prints the full sha if usable
  local c=$1 src=$2
  if [ -z "$c" ]; then echo "$src: unknown" >&2; return 1; fi
  if ! git cat-file -e "$c^{commit}" 2>/dev/null; then echo "$src $c: not in the history" >&2; return 1; fi
  if [ "$(git rev-parse "$c^{commit}")" = "$(git rev-parse "$sha^{commit}")" ]; then
    echo "$src $c: already the deployed commit (re-run)" >&2; return 1; fi
  if ! git merge-base --is-ancestor "$c" "$sha"; then echo "$src $c: not an ancestor of $sha (forced reset?)" >&2; return 1; fi
  echo "Range from $src $c" >&2
  git rev-parse "$c^{commit}"
}

from=""
if [ -n "${GH_TOKEN:-}" ] && [ -n "${GITHUB_REPOSITORY:-}" ]; then
  gh_live=$(gh api "repos/$GITHUB_REPOSITORY/deployments?environment=production&per_page=30" --jq '.[] | "\(.id) \(.sha)"' 2>/dev/null \
    | while read -r id dsha; do
        state=$(gh api "repos/$GITHUB_REPOSITORY/deployments/$id/statuses?per_page=1" --jq '.[0].state // ""' 2>/dev/null)
        if [ "$state" = "success" ]; then echo "$dsha"; break; fi
      done)
  from=$(usable "$gh_live" "the last successful production deployment") || from=""
else
  echo "No GH_TOKEN / GITHUB_REPOSITORY: GitHub deployments not read" >&2
fi

if [ -z "$from" ] && [ -n "$url" ]; then
  live=$(curl -s --max-time 20 "$url/actuator/info" \
    | python3 -c "import sys,json; print(json.load(sys.stdin).get('deploy',{}).get('commit',''))" 2>/dev/null || true)
  from=$(usable "$live" "the live commit") || from=""
fi

if [ -z "$from" ]; then
  if git cat-file -e "$before^{commit}" 2>/dev/null; then
    from=$before
    echo "Fallback: range from github.event.before ($before)" >&2
  else
    from="$sha^"
    echo "Fallback: github.event.before unusable ($before), range = the deployed commit only" >&2
  fi
fi
echo "range=$from..$sha"
