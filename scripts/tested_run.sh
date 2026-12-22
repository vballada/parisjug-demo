#!/usr/bin/env bash
# Lets the run on main reuse the results of a pull request run that tested exactly the same app files.
#
# Usage: bash scripts/tested_run.sh hash [commit]   → a hash of the files that run in the app or test it
#        bash scripts/tested_run.sh find <hash>     → the id of a green pull request run with that hash, or nothing
# Ignored files: the same as scripts/app_changed.sh. A green run leaves the artifact "tested-<hash>" (kept 1 day).
# "find" needs GH_TOKEN (actions: read) and GITHUB_REPOSITORY. It only trusts runs of this repository, never of a
# fork, and prints nothing on any error: the tests then run as usual.
set -euo pipefail
case "$1" in
  hash)
    git ls-tree -r "${2:-HEAD}" \
      | awk -F'\t' '$2 !~ /(^|\/)openspec\// && $2 !~ /^(api\/|\.claude\/|\.agents\/)/ && $2 !~ /\.md$/' \
      | git hash-object --stdin
    ;;
  find)
    # An API error can print its body: only a number is a run id.
    run=$(gh api "repos/$GITHUB_REPOSITORY/actions/artifacts?name=tested-$2&per_page=20" --jq '
      [.artifacts[] | select((.expired | not) and .workflow_run.head_repository_id == .workflow_run.repository_id)
       | .workflow_run.id] | first // empty' 2>/dev/null) || run=""
    if [[ "$run" =~ ^[0-9]+$ ]]; then echo "$run"; fi
    ;;
  *) echo "Usage: $0 hash [commit] | find <hash>" >&2; exit 2 ;;
esac
