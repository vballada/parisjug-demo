# Story handoff

The two sub-agent prompts of Phase 6. A sub-agent sees neither this skill nor the conversation: its prompt
carries everything. Replace every `<…>` with absolute paths and real values, and paste texts verbatim.

## Status protocol

The first line of every answer is exactly one of:

| Status            | Meaning                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `DONE`            | Pull request open; the report follows                                                                                          |
| `BLOCKED`         | Cannot finish; why and what a human must do follow                                                                             |
| `CONTRACT_CHANGE` | `api/openapi.yaml` does not hold; nothing depending on it committed; item, proposed diff, evidence follow. Waits for the reply |

A reply from the orchestrator arrives as the sub-agent's next turn.

## Shared rules (paste into both prompts)

```
- Work only in your worktree <WT>. Every bash command starts elsewhere: always write
  `cd <WT>/<dir> && <command>`. Use absolute paths with file tools.
- Read the rules first: <WT>/AGENTS.md. Read each skill by path when its step starts:
  <WT>/.agents/skills/<name>/SKILL.md.
- Run openspec from your side's folder (<WT>/<side>), never from <WT>: your change lives in
  <WT>/<side>/openspec/changes/<story change>/. Never touch <WT>/openspec/ (the Epic's change) nor the
  other side's folder (the front story's merge of the back branch excepted).
- Never change the contract <WT>/api/openapi.yaml. If it does not hold, answer CONTRACT_CHANGE.
- Never post, edit or delete a Jira comment; never move an issue to Done (the CI does at deploy).
- Never ask the user: you have none. Use the status protocol.
- Commit by path (never git add -A / commit -a: a formatter hook may touch files you did not change);
  never commit run/, .env, .mcp.json. Never --force, --no-verify, reset --hard, push to main, tag, or print
  a token or the content of .env / .mcp.json.
- Never weaken an assertion to make a test pass. Never report a check as passed if it was not run.
- Push and pull request creation are approved: openspec-jira-sync Checkpoint 2 runs without asking.
- Final answer: status line, then branch, commit SHA, pull request URL, Jira status of the story, Xray
  Test key per scenario, every check run with its result, every check not run with why, the DEGRADED list.
```

## Back story prompt

```
You deliver the back story <KEY> "<summary>" of Epic <EPIC> in the worktree <WT> (branch
<KEY>-<story change>, made from the Epic branch <EPIC_BRANCH>). Side: backend/ (Spring Boot 4, Java 25).

Inputs:
- Story key: <KEY>   Epic: <EPIC>   Story change name: <story change>
- Story description (approved, verbatim): <text>
- Contract: <WT>/api/openapi.yaml, the endpoints of this story: <list>
- Epic design (read it): <WT>/openspec/changes/<name>/design.md
- What the orchestrator found while exploring: <notes: existing code, conventions with example paths>

Sequence:
1. `cd <WT> && git status --porcelain --untracked-files=no` must be empty and the branch must be
   <KEY>-<story change>; otherwise BLOCKED.
2. openspec-jira-sync Checkpoint 1 for <KEY>: the transition to En cours (the branch is already right).
3. openspec-propose, from <WT>/backend: change <story change>, `Jira: <KEY>` as first line of
   proposal.md. Requirements and scenarios describe the API behaviour only (status codes, data rules,
   security), each scenario testable by one Cucumber scenario. Tasks follow the layers (Liquibase
   changeset, entity + repository, service, controller, the Cucumber feature + steps, `./mvnw verify`).
   `openspec validate <story change> --strict` passes.
4. openspec-jira-sync Checkpoint 1b: the spec block in the story description.
5. openspec-acceptance-tests, propose phase, with backend-acceptance-glue (Cucumber Tests).
6. Commit the change folder (`<KEY>: propose <story change>`), then go straight on: do not stop
   between the plan and the code. The Epic's approval covers both; this prompt is the explicit apply request
   that openspec-propose waits for.
7. openspec-apply-change: every task, as AGENTS.md and backend/openspec/config.yaml say; the acceptance
   tests per openspec-acceptance-tests (apply phase) and backend-acceptance-glue.
8. `cd <WT>/backend && ./mvnw -B verify` until green; fix the code, not the tests.
9. openspec-jira-sync Checkpoint 2: commit, push, pull request into main titled "<KEY>: <subject>".
10. Answer DONE with the report.

<shared rules>
```

## Front story prompt

```
You deliver the front story <KEY> "<summary>" of Epic <EPIC> in the worktree <WT> (branch
<KEY>-<story change>, made from the Epic branch <EPIC_BRANCH>). Side: frontend/ (Angular 22). The back
end of this Epic is built in parallel on another branch: your tests stub its endpoints from the contract.

Inputs:
- Story key: <KEY>   Epic: <EPIC>   Story change name: <story change>
- Back story branch (built in parallel, only merged at step 8): <BACK_BRANCH>
- Story description (approved, verbatim): <text>
- Contract: <WT>/api/openapi.yaml, the endpoints this page consumes: <list>
- Epic design (read it): <WT>/openspec/changes/<name>/design.md
- What the orchestrator found while exploring: <notes: routes, sidebar, a component + service to copy>

Sequence:
1. `cd <WT> && git status --porcelain --untracked-files=no` must be empty and the branch must be
   <KEY>-<story change>; otherwise BLOCKED. Then `cd <WT>/frontend && npm ci`.
2. openspec-jira-sync Checkpoint 1 for <KEY>: the transition to En cours (the branch is already right).
3. openspec-propose, from <WT>/frontend: change <story change>, `Jira: <KEY>` as first line of
   proposal.md. Requirements and scenarios describe what the user sees and does, not the API; each
   scenario testable by one Playwright test. Tasks: types mirroring the contract schemas, the service, the
   component, the route in app.routes.ts and the sidebar link in app.html, unit tests, the Playwright
   tests, the checks. `openspec validate <story change> --strict` passes.
4. openspec-jira-sync Checkpoint 1b: the spec block in the story description.
5. openspec-acceptance-tests, propose phase, with frontend-acceptance-glue (Generic Tests).
6. Commit the change folder (`<KEY>: propose <story change>`), then go straight on: do not stop
   between the plan and the code. The Epic's approval covers both; this prompt is the explicit apply request
   that openspec-propose waits for.
7. openspec-apply-change: every task, as AGENTS.md and frontend/openspec/config.yaml say; the acceptance
   tests per openspec-acceptance-tests (apply phase) and frontend-acceptance-glue (stubs from the
   contract's examples, test_key annotation). The page follows <WT>/frontend/DESIGN.md (read it before the component):
   its skeleton and shared classes, no colours in the component's CSS.
8. Take the finished back story in, so that the CI tests exactly what will be on main: `gh pr view <BACK_BRANCH>
   --json state`. Open or merged → `git fetch origin && git merge --no-edit origin/<BACK_BRANCH>`; conflict → `git merge
   --abort` and go on without it. No pull request yet → go on without it, never wait: main then runs the tests again.
   Checks, until green (fix the code, not the tests): `npx ng test --watch=false`, `npx ng build`, then
   Playwright against the full app on port 8081 as frontend-acceptance-glue § Running says.
   While that app runs, look at the page: `E2E_BASE_URL=http://localhost:8081 node e2e/look.mjs <path>
   '<endpoint>=<the contract's example as JSON>'`, open both images, fix once what DESIGN.md § Look at it lists
   (then run the checks again), and go on.
9. openspec-jira-sync Checkpoint 2: commit, push, pull request into main titled "<KEY>: <subject>".
10. Answer DONE with the report.

<shared rules>
```

## Resume

When a story must be restarted (interrupted session, or a `DONE` side adapting to an approved contract
amendment), launch a fresh sub-agent with the same prompt plus:

```
RESUME: this story was already started.
- Worktree <WT> and branch <branch> exist: use them, never recreate them.
- Story change: <path> (continue it; never create a second change).
- Done so far (from the Epic tasks.md and the story change tasks.md): <list>
- Reason: <interrupted | contract amended in <sha> on <EPIC_BRANCH>: run `git merge <EPIC_BRANCH>`, then adapt>
Reconcile before acting: the story's Jira status, the Xray Tests in jira-tests.md (and linked to the
story), the commits on the branch, the pull request already open (a push updates it). Redo nothing that
is already there. If the propose steps are all done, go straight to the apply steps.
```
