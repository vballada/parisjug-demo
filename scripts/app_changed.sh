#!/usr/bin/env bash
# Prints "true" when a file that runs in the app differs between two commits, else "false".
# Ignored: openspec/ (any level), api/, the skills and docs. A commit git does not know counts as a change.
# Usage: bash scripts/app_changed.sh <from> <to>
set -euo pipefail
changed=$(git diff --name-only "$1" "$2" 2>/dev/null || echo "unknown")
echo "$changed" >&2
if grep -vE '(^|/)openspec/|^(api/|\.claude/|\.agents/)|\.md$' <<< "$changed" | grep . > /dev/null; then
  echo true
else
  echo false
fi
