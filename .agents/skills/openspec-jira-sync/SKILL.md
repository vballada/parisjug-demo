---
name: openspec-jira-sync
description: 'Keep a Jira story (or Epic) of project APP in step with its OpenSpec change, in any of the three OpenSpec roots (openspec/, backend/openspec/, frontend/openspec/), through the Jira MCP tools. Use when a Jira key (APP-nn) is given while exploring or proposing a change (moves the issue to "En cours" and creates the APP-nn branch), when openspec-propose has written the specs of a change linked to a story (publishes them in the story description), and when openspec-apply-change has checked the last task (commits the change, pushes and opens the GitHub pull request). Also use to re-publish a spec or retry a transition on request.'
---

# OpenSpec ↔ Jira sync

Overlay skill: runs alongside `openspec-explore` / `openspec-propose` / `openspec-apply-change`, never
replaces them. Jira Cloud site of the demo, project `APP`, through the `jira` MCP server (mcp-atlassian).
The workflow has three statuses (`À faire`, `En cours`, `Terminé`) and no review status: transitions are
resolved by the **status category** of their target, never by a hard-coded name or id.

**Done is never set by an agent.** The CI moves a story to Done when its pull request is deployed, and
the Epic with its last story (`scripts/jira_deployed.py`). **No Jira comment either**: the CI writes the
"Deployed" comment.

## Which OpenSpec root

The change lives in the root of its level; run `openspec` from that folder (`AGENTS.md`):

| Level       | Root                 | Run from    |
| ----------- | -------------------- | ----------- |
| Epic        | `openspec/`          | repo root   |
| Back story  | `backend/openspec/`  | `backend/`  |
| Front story | `frontend/openspec/` | `frontend/` |

Below, `<root>` is that folder and `<change>` the change name.

## Key resolution

1. A key matching `APP-\d+` in the request.
2. Else the `Jira: APP-nn` line of `<root>/changes/<change>/proposal.md`.
3. Else ask the user (inside an orchestrated run: you have no user, answer `BLOCKED`). Once known, write
   `Jira: APP-nn` as its own line at the top of `proposal.md` if it is not there.

## Checkpoint 1 — Start of work (explore / propose)

1. `jira_get_transitions` on the key. Pick the transition whose `to.statusCategory.key` is
   `indeterminate` (`En cours`). Exactly one → `jira_transition_issue` with its id. Already in that
   category (no such transition, `jira_get_issue` shows it) → nothing. Zero or several candidates →
   "Ambiguous transition" below.
2. Branch `APP-nn-<change>` (the key + the change name, `AGENTS.md`):
   - the current branch (`git branch --show-current`) already starts with `APP-nn-` → stay on it
     (an orchestrated run created it in its worktree);
   - otherwise `git checkout -b APP-nn-<change>` from the branch you are on (a story starts from its Epic
     branch). Uncommitted changes are carried over; never stash or discard them.

## Checkpoint 1b — Spec published (end of propose)

Fires once, when `openspec-propose` has written every artifact of a change with a key. Re-publish only
on request. An Epic change has no specs (`skip_specs`): nothing to publish.

1. Collect `<root>/changes/<change>/specs/<capability>/spec.md`, sorted by capability. None → skip.
2. Build the managed block, in **Markdown** (the MCP converts it for Jira Cloud):
   ```markdown
   ## OpenSpec spec: <change>

   _Generated from `<root>/changes/<change>/specs/`. Edit the spec in the repo: edits made here are overwritten._

   ### <capability>

   #### Requirement: <name>

   <requirement text>

   **Scenario: <title>**

   - **WHEN** …
   - **THEN** …
   ```
   Drop the `# …` title and the `## ADDED Requirements` lines of the delta when the change only adds; keep
   `MODIFIED` / `REMOVED` / `RENAMED` as a `####` line before their requirements.
3. `jira_get_issue` (field `description`) → the current description, as Markdown.
4. If it has a `## OpenSpec spec: <change>` heading, replace from that heading to the next
   `## OpenSpec ` heading or the end. Otherwise append the block after a blank line. Text written by a
   human stays as it is.
5. `jira_update_issue` with `fields: {"description": "<full new text>"}` (it replaces the whole field),
   then read it back: the block must be there. Not there → warn, continue.

## Checkpoint 2 — Ready for review (last task checked)

Fires when `openspec-apply-change` reports 0 unchecked tasks for a change with a key.

1. **Commit only the files of this change.** A formatter hook may have touched other files: never
   `git add -A` / `git commit -a`. Stage by path: the change folder and the source and test files the
   tasks created or modified (`git status --porcelain`, and look at each file you did not write: leave it
   out). Never stage `run/`, `.env`, `.mcp.json`. Message: `APP-nn: <what the story delivers>`.
2. Push and open the pull request:
   - **orchestrated run** (the prompt says push and pull request are approved) → do it without asking;
   - otherwise ask once ("push `<branch>` and open a pull request into `main`?"), and on no stop here.

   ```bash
   git push -u origin <branch>
   gh pr create --base main --head <branch> --title "APP-nn: <same subject>" --body-file <file>
   ```

   Body (write it to a temporary file outside the repo):
   - first line `Jira: APP-nn` (and `Epic: APP-nn` for a story), then what it delivers in 2-4 bullets;
   - **Checks**: each command run and its result; every check **not run** listed as not run, with why
     (`AGENTS.md`: never report a check as passed if it was not run);
   - **Xray Tests**: `<scenario> → APP-nn`, from `jira-tests.md`;
   - the attribution lines your harness asks for, if any.

   A pull request already open for the branch (`gh pr view <branch>`) → the push updated it; do not open
   a second one. Keep its URL for the report.

3. No transition: the story stays `En cours` until the CI deploys it.

## Ambiguous transition

Zero or several candidates: list the `{id, name, to}` of `jira_get_transitions`. Interactive → ask which.
Otherwise warn (current status, category looked for, transitions available) and continue: a Jira
problem never blocks the OpenSpec work.

## Guardrails

- Never hard-code a status name, transition id or custom field id.
- Never move an issue to a `done` category, never post a Jira comment.
- Never change a description outside the `## OpenSpec spec: <change>` block.
- Never `git push --force`, `--no-verify`, never push to `main`.
- Never ask again for a key already written in `proposal.md`.
