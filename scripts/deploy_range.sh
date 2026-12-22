#!/usr/bin/env bash
# Git range of the commits a deploy delivers, for jira_deployed.py --range.
#
# Usage: scripts/deploy_range.sh <app-url> <before-sha> <deployed-sha>   → prints "range=<from>..<deployed-sha>"
# <from> is the commit live before this deploy ($APP_URL/actuator/info deploy.commit), so that a deploy
# cancelled by a newer merge (cancel-in-progress) still gets its stories moved to Done by the next one.
# Fallback to <before-sha> (github.event.before) when the live commit is unknown: app asleep or unreachable,
# commit not in the history, not an ancestor (forced reset), or the deployed commit itself (a re-run).
set -uo pipefail
url=${1%/}; before=$2; sha=$3

live=""
if [ -n "$url" ]; then
  live=$(curl -s --max-time 20 "$url/actuator/info" \
    | python3 -c "import sys,json; print(json.load(sys.stdin).get('deploy',{}).get('commit',''))" 2>/dev/null || true)
fi

from=""
if [ -z "$live" ]; then
  echo "Live commit: unknown (no answer from ${url:-<no APP_URL>})" >&2
elif ! git cat-file -e "$live^{commit}" 2>/dev/null; then
  echo "Live commit $live: not in the history" >&2
elif [ "$(git rev-parse "$live^{commit}")" = "$(git rev-parse "$sha^{commit}")" ]; then
  echo "Live commit $live: already the deployed commit (re-run)" >&2
elif ! git merge-base --is-ancestor "$live" "$sha"; then
  echo "Live commit $live: not an ancestor of $sha (forced reset?)" >&2
else
  from=$(git rev-parse "$live^{commit}")
  echo "Range from the live commit $live" >&2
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
