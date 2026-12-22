---
name: ship-epic
description: 'Deliver a whole Jira Epic of project APP in this repo, contract first: one [Back] story (backend/) and one [Front] story (frontend/). Use when the user says "ship epic APP-nn" (or gives an Epic key or URL to implement), or "archive epic APP-nn". Reads the Epic, moves it to En cours, writes the Epic OpenSpec change (openspec/) and the contract (api/openapi.yaml), opens the Epic pull request and stops once for its approval (or, with "ship epic APP-nn auto", the demo mode, shows the approval report and goes on without asking), then creates the two stories in Jira and runs the back and front stories as two parallel sub-agents, each in its own git worktree, up to their pull requests. With "auto" it then merges the three pull requests once their checks are green (Epic → back → front) and follows the deploy. Never comments on Jira, never moves anything to Done (the CI does at deploy).'
argument-hint: "<APP-nn | Jira Epic URL> [auto] | archive <APP-nn>"
---

# Ship an Epic (orchestrator)

**Read the Epic → explore → Epic change + contract → Epic pull request → approval → two stories in Jira →
back ‖ front sub-agents → two pull requests → report.** Later: **archive** once the front PR is merged.

Read `AGENTS.md` first: its rules bind you and the sub-agents. The flow it describes:

- Three OpenSpec roots, one change per level: `openspec/` (the Epic, no spec delta), `backend/openspec/`
  (back story), `frontend/openspec/` (front story). Run `openspec` from the root's folder.
- `api/openapi.yaml` is the only contract; the Epic pull request writes it, the stories implement it.
- Branches `APP-nn-short-name`; three pull requests into `main`, titles starting with their key. Story
  branches start from the Epic branch as soon as the Epic is approved. Merge order: Epic → back → front.
- The Epic pull request only touches `openspec/` and `api/`: it is not deployed. Each deploy moves the
  stories it delivers to Done; the Epic goes to Done with its last story (`scripts/jira_deployed.py`).

Who does what:

| Level       | Change in            | Workflow                                                                                                                               |
| ----------- | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Epic        | `openspec/`          | this skill, with `openspec-propose` / `openspec-archive-change`                                                                        |
| Back story  | `backend/openspec/`  | sub-agent: `openspec-propose` → `openspec-apply-change` + `openspec-jira-sync`, `openspec-acceptance-tests`, `backend-acceptance-glue` |
| Front story | `frontend/openspec/` | sub-agent: the same, with `frontend-acceptance-glue`                                                                                   |

References, read when their phase starts:

- [references/approval-step.md](references/approval-step.md): the approval report and the amend loop.
- [references/story-handoff.md](references/story-handoff.md): the two sub-agent prompts and their status protocol.

Below, `REPO` is the absolute path of this checkout (`git rev-parse --show-toplevel`), `EPIC` the Epic
key, `<name>` the Epic change name and `EPIC_BRANCH` = `EPIC-<name>` (e.g. `APP-60-talk-page`).

## Modes

- `ship epic <EPIC>` (or a key or URL alone) → **ship**, from Phase 0.
- `ship epic <EPIC> auto` → **ship** with **auto-approval** (the demo mode on stage): the same run, but
  Phase 4 shows its report and approves without asking, and Phase 8 merges the three pull requests once
  their checks are green, then follows the deploy. Only this word turns it on, also on resume.
- A branch `<EPIC>-*` already exists (`git fetch origin`, then `git branch -a --list "*<EPIC>-*"`) →
  **resume**: check it out (`--track` the remote one if only the remote exists), find the change
  (`grep -l "^Jira: <EPIC>" openspec/changes/*/proposal.md`), read its `tasks.md` and continue at the first
  unchecked task. Before redoing a Jira write, look for its effect (a child of the Epic with the planned
  summary, the description block already there): found → tick it, move on. A story already started →
  relaunch its sub-agent in resume mode ([story-handoff.md § Resume](references/story-handoff.md#resume)).
- `archive epic <EPIC>` → **archive** (last section).
- Anything else → ask which Epic.

Tick each task of the Epic change's `tasks.md` **right after** its effect is verified, and commit (and
push, once the pull request exists) after each phase, so that an interrupted run never repeats a write.

## Blocking policy

Only these stop a run; anything else becomes a `DEGRADED:` line, carried to the approval report and the
final report.

| Stop                                        | Why                              |
| ------------------------------------------- | -------------------------------- |
| Jira unreachable, or the key is not an Epic | no requirements                  |
| `gh` not authenticated                      | no pull requests                 |
| Tracked, uncommitted changes in `REPO`      | never branch over someone's work |
| The user aborts at the approval             | nothing approved                 |

---

## Phase 0 — Preflight

1. The Jira MCP tools are loaded; `openspec --version` works; `gh auth status` is logged in.
2. `.env` has the Xray API key: `grep -c '^XRAY_CLIENT_ID=' .env` (never print the file). Missing →
   `DEGRADED:` the sub-agents will write the tests without Xray keys.
3. `git status --porcelain --untracked-files=no` is empty. Not empty → stop and ask; never stash, discard
   or commit it (a formatter hook may have touched files: the user decides).
4. `git fetch origin && git checkout main && git pull --ff-only origin main` (resume: the Epic branch).

## Phase 1 — Read and start the Epic

1. `jira_get_issue <EPIC>`: issue type must be `Epic` (else stop). Keep summary, description, status.
2. Children: `jira_search` with `parent = <EPIC>`. Expected: none (the seed creates the Epic alone), or the
   `[Back] …` / `[Front] …` stories of an earlier run, which are reused. Any other child is listed in the
   report and left untouched.
3. Move the Epic to `En cours`: `jira_get_transitions`, the one transition whose `to.statusCategory.key`
   is `indeterminate` → `jira_transition_issue`. Already there → nothing. None or several →
   `DEGRADED:` with the list. **The only Jira write before the approval. No comment.**

## Phase 2 — Explore (inline)

The repo is small: read it yourself, no sub-agent. Read `AGENTS.md`, the three `config.yaml`,
`api/openapi.yaml`, the main specs (`backend/openspec/specs/`, `frontend/openspec/specs/`) and the code the
Epic touches: back (a controller → service → repository chain, the Liquibase changelog, `WebConfig` for
security), front (`app.routes.ts`, the sidebar in `app.html`, a component with its service and type).
Note what already exists, the conventions to follow (one example path each), and open questions.

## Phase 3 — Epic change, contract, Epic pull request

1. Names (kebab-case, short): `<name>` for the Epic (`talk-page`), the back story change (`talk-links-api`)
   and the front story change (`talk-page-ui`).
2. `git checkout --no-track -b <EPIC_BRANCH> origin/main`.
3. From `REPO`: `openspec new change <name>`, then add the line `skip_specs: true` to
   `openspec/changes/<name>/.openspec.yaml`: an Epic change has no spec delta (requirements and scenarios
   belong to the stories), and with it `openspec validate` accepts zero deltas.
4. Write the artifacts, following `openspec-propose` and the rules of `openspec/config.yaml`:
   - `proposal.md`: first line `Jira: <EPIC>`; Why; What changes; **Stories**: one table row per side
     (side, Jira summary `[Back] …` / `[Front] …`, story change name, key `to create`), then each story's
     full Jira description (Markdown): the user-story sentence, scope, acceptance criteria as bullets, the
     endpoint(s) it builds or consumes, out of scope. Cover everything the Epic description asks; a part
     left out is stated with why. Impact (folders).
   - `design.md`: the contract decisions, endpoint by endpoint (method, path, schema, status codes,
     security, why), data (Liquibase changeset, startup data), what each story owns, risks.
   - `tasks.md`, exactly:
     ```markdown
     ## 1. Contract

     - [ ] 1.1 Contract written in api/openapi.yaml
     - [ ] 1.2 Epic pull request opened
     - [ ] 1.3 Epic approved

     ## 2. Jira

     - [ ] 2.1 [Back] story created
     - [ ] 2.2 [Front] story created
     - [ ] 2.3 Story keys recorded in proposal.md
     - [ ] 2.4 Epic description block written

     ## 3. Stories

     - [ ] 3.1 Back story: pull request opened
     - [ ] 3.2 Front story: pull request opened

     ## 4. Close

     - [ ] 4.1 Story changes and this change archived (after the front pull request is merged)
     ```
   - `api/openapi.yaml`: the new paths and schemas, in the file's own conventions (naming, `$ref`s,
     `adminToken` security on writes, reads public), with an **`example` on every new schema** (the front
     tests stub the API from them). Never change an existing operation unless the Epic asks it.
5. `openspec validate <name>` passes; re-read the whole `api/openapi.yaml` (valid YAML, every `$ref`
   resolves).
6. Tick 1.1, then commit only these paths and open the Epic pull request:
   ```bash
   git add openspec/changes/<name> api/openapi.yaml
   git commit -m "<EPIC>: <Epic summary>: OpenSpec change and contract"
   git push -u origin <EPIC_BRANCH>
   gh pr create --base main --head <EPIC_BRANCH> --title "<EPIC>: <Epic summary>" --body-file <tmp file>
   ```
   Body: `Jira: <EPIC>`, the two planned stories (one line each), the contract (one line per endpoint),
   "Touches only `openspec/` and `api/`: not deployed", the attribution lines your harness asks for. Tick
   1.2, commit, push.

## Phase 4 — Approval

→ [approval-step.md](references/approval-step.md). The user reviews the Epic pull request and answers
**approve**, **amend** or **abort**. Nothing is written in Jira, Xray or the code before approval
(except the Phase 1 transition). Approve → tick 1.3, commit, push.

**Auto-approval** (`auto`): show the same report, then the line "Auto-approved (demo mode): creating the
stories." instead of the question; no amend loop. Tick 1.3 as `- [x] 1.3 Epic approved (auto-approved,
demo mode)`, commit, push, go on. Any `DEGRADED:` line so far still shows in the report but does not stop
the run. A `CONTRACT_CHANGE` from a story is **not** auto-approved: it still asks (Phase 6).

## Phase 5 — Jira: the two stories

1. For each side: a child of the Epic with exactly the planned summary (Phase 1) → reuse it. Otherwise
   `jira_create_issue`: `project_key: "APP"`, `issue_type: "Story"`, the summary, the approved description
   from `proposal.md` (Markdown), `additional_fields: {"parent": "<EPIC>"}`. Read it back
   (`jira_get_issue`): its parent must be the Epic. Creation failed → that side is `BLOCKED`, not launched.
   Tick 2.1 / 2.2.
2. Write the keys in `proposal.md` (the Stories table), tick 2.3.
3. Epic description block, in Markdown, appended after the reporter's text (never change that text). If a
   `## OpenSpec Epic: <name>` heading is there, replace from it to the next `## OpenSpec ` heading or the
   end:
   ```markdown
   ## OpenSpec Epic: <name>

   _Generated from `openspec/changes/<name>/`. Edit the change in the repo: edits made here are overwritten._

   - Back: <KEY> [Back] … (change `backend/openspec/changes/<back change>`)
   - Front: <KEY> [Front] … (change `frontend/openspec/changes/<front change>`)
   - Contract: `GET /v1/…`: <one line>
   - Epic pull request: <URL>
   ```
   `jira_update_issue` with the full description, read it back, tick 2.4.
4. Commit (`<EPIC>: record the story keys`) and push: the Epic pull request now shows the keys.

## Phase 6 — Back ‖ front sub-agents

1. One worktree per story, branched from the Epic branch (one checkout cannot hold two branches):
   ```bash
   git worktree add -b <BACK_KEY>-<back change> "$(dirname REPO)/$(basename REPO)-<BACK_KEY>" <EPIC_BRANCH>
   git worktree add -b <FRONT_KEY>-<front change> "$(dirname REPO)/$(basename REPO)-<FRONT_KEY>" <EPIC_BRANCH>
   ```
   Already there (resume) → reuse it, never recreate the branch.
2. Launch **both sub-agents at once, in the background**, with the prompts of
   [story-handoff.md](references/story-handoff.md) (Claude Code: the Agent tool, `general-purpose`,
   in the background, continued with SendMessage; Copilot CLI: a background task, continued with
   `write_agent`). Write their ids under task 3 in `tasks.md`. Wait for their notifications; do not poll.
3. Handle each status line:
   - `DONE` → check, in its worktree: the story change exists under its root with `Jira: <KEY>`;
     `git diff $(git merge-base <EPIC_BRANCH> HEAD) HEAD -- api/` is empty (contract untouched); `jira-tests.md`
     has one key per scenario (or the run says why not). A failed check → send the sub-agent what to fix;
     contract touched → handle as `CONTRACT_CHANGE`. Then record branch, pull request URL, Xray Test keys, checks
     run / not run under its task; tick it.
   - `BLOCKED` → record why and what the user must do; the other side continues.
   - `CONTRACT_CHANGE` → show the user the item, the proposed diff of `api/openapi.yaml`, the evidence and
     the impact on the other side ([approval-step.md § Contract amendment](references/approval-step.md#contract-amendment)).
     Approved → in `REPO`, on the Epic branch, apply the diff, update `design.md`, commit
     (`<EPIC>: amend the contract`), push; send both sub-agents: "Contract amended in <sha> on
     <EPIC_BRANCH>: run `git merge <EPIC_BRANCH>` in your worktree, adapt, continue." A side already `DONE`
     is relaunched in resume mode to adapt (its push updates its pull request). Rejected → tell the asking
     side to continue on the current contract or answer `BLOCKED`.

## Phase 7 — Wrap up

1. Results per story under tasks 3.1 / 3.2 (key, branch, pull request, Xray Tests, checks). Commit
   (`<EPIC>: record the delivery`), push.
2. Report in chat:
   - Epic key and status (`En cours`, by design: the CI moves it to Done with its last story);
   - the three pull requests and the **merge order: Epic → back → front**;
   - per story: key, pull request, Xray Test per scenario, checks run and their results, checks not run;
   - the deploy: back and front merged back to back give one deploy (a newer merge cancels the deploy in
     progress), which moves both stories and the Epic to Done;
   - every contract amendment and the whole `DEGRADED:` list with what to do;
   - without `auto`: "Once the front pull request is merged: `archive epic <EPIC>`." With `auto`: go on
     with Phase 8.

## Phase 8 — Merge and follow the deploy (`auto` only)

Without `auto`, the run ends at Phase 7: the user merges. With `auto`, the run merges by itself, but
only green pull requests, in order, and nothing after a failure.

1. For each pull request, Epic, back, front: take its head commit
   (`gh pr view <n> --json headRefOid,state,mergeable`) and wait, up to 15 min, for the check **`Tests green`** of
   that commit, the three in parallel (one background command each, looking every 5 s):
   `gh api "repos/{owner}/{repo}/commits/<sha>/check-runs?check_name=Tests%20green" --jq '.check_runs[0].conclusion // empty'`.
   `success` = the tests passed, or no app file changed (the Epic: seconds). Do not wait for the whole run: the
   Xray upload goes on after the merge, and step 4 checks it.
2. All three `success` and `mergeable` → merge in this order, one right after the other, with merge commits
   (the merge messages carry the branch names, which `jira_deployed.py` reads) and only the commit that was
   tested: `gh pr merge <epic> --merge --match-head-commit <sha>`, then the back, then the front the same way.
   Check each merge (`gh pr view <n> --json state` is `MERGED`) before the next one. Already `MERGED`
   (resume) → skip it.
3. A `Tests green` check failed or never came, a pull request is not mergeable, or a merge failed → merge nothing more, stop, and
   report which one and why, with its run URL. Pull requests already merged stay merged; the user merges
   the rest by hand once fixed, in the same order.
4. Follow the deploy, read-only (it reuses the front pull request's test results when the app files are
   identical: `App changed?` prints the run): the CI run of the front merge commit on `main`
   (`gh run list --branch main --commit <sha>`), `gh run watch <id> --exit-status`. Then check
   `$APP_URL/actuator/info` (`deploy.commit` = the front merge commit, short) and read the three Jira
   issues (`jira_get_issue`): the stories and the Epic should be in a `done` category. Never move them
   yourself: an issue not done is a `DEGRADED:` line ("Jira not moved by the deploy: <keys>; check the
   Tell Jira step of <run URL>").
   Last, the `Send results to Xray` job of the back and front pull request runs must be `success` (wait for it if
   it still runs): failed → `DEGRADED:` with the run URL and `gh run rerun <id> --failed`.
5. Report: merge times, deploy run URL, time from the first merge to live, the Jira statuses, and
   "After the talk: `archive epic <EPIC>`."

---

## Archive mode — `archive epic <EPIC>`

1. In `REPO`: `git fetch origin`, find the Epic change (`Jira: <EPIC>`), read the story keys, branches and
   pull requests from its `proposal.md` and `tasks.md`.
2. Each of the three pull requests is merged: `gh pr view <number> --json state,mergedAt`. Not merged →
   say which and stop (`AGENTS.md`: never archive before the merge).
3. Clean tree check (Phase 0 step 3), `git checkout main && git pull --ff-only origin main`,
   `git checkout -b <EPIC>-archive`.
4. Archive the story changes through `openspec-archive-change`, each from its folder
   (`cd backend && openspec archive <back change> --yes`, the same in `frontend/`). A new capability's
   spec starts with "Purpose: TBD - created by archiving change …": replace it with one sentence from the
   story's proposal. `openspec validate --specs --strict` in both folders.
5. Tick 4.1 in the Epic change, then archive it from `REPO`: `openspec archive <name> --yes` (it declares
   `skip_specs`: no spec is touched).
6. Commit the three `openspec/` folders (`<EPIC>: archive <name>`), push, open a pull request titled
   `<EPIC>: archive <name>`: it touches only `openspec/`, so it is not deployed.
7. Remove the two story worktrees (`git worktree remove <path>`) when they are clean; otherwise list them.
   Never transition the Epic: the CI did.

---

## Guardrails

These bind you and the sub-agents (repeated in their prompts).

- Never post, edit or delete a Jira comment; never move an issue to a `done` category.
- Never hard-code a status name, a transition id or a custom field id: resolve them per issue.
- Xray Tests exist only at story level, created by each story's own run from its own change.
- The contract changes only through an approval (Phase 4 or a `CONTRACT_CHANGE`).
- Commit by path, never `git add -A` / `git commit -a`; never commit `run/`, `.env`, `.mcp.json`.
- Never discard, stash or overwrite uncommitted work you did not make.
- Never `--force`, `--no-verify`, `git reset --hard`, push to `main`, or create a tag or release; never
  print a token or the content of `.env` / `.mcp.json`.
- Merge a pull request only in Phase 8 (`auto`), only with its checks green, Epic → back → front.
- Ask the user only at the approval (not in `auto` mode) and for a `CONTRACT_CHANGE`; otherwise decide, write the decision in
  the Epic change, and keep going.
