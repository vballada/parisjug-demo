# Rules for coding agents

This repo is the live demo of the Paris JUG talk "OpenSpec / JIRA / Xray workflow".
One deployable: the Spring Boot app (`backend/`) serves the Angular build (`frontend/`).

## Workflow
- Every change goes through OpenSpec: explore → propose → apply → archive.
- Three OpenSpec roots, one change per level (run `openspec` from that folder):
  - `openspec/` = the Epic: scope, the stories, the contract decisions. No spec delta: its `.openspec.yaml` declares `skip_specs: true`.
  - `backend/openspec/` = the back story: API requirements and their scenarios.
  - `frontend/openspec/` = the front story: display requirements and their scenarios.
- Scenarios live in the story changes, so each Xray Test is linked to its story.
- The Jira key of the Epic or story is written in the change's `proposal.md` (`Jira: APP-nn`) and in the branch name (`APP-nn-short-name`).
- Pull requests, each title starting with its Jira key: first one for the Epic (its OpenSpec change and the contract), then one per story.
- Story branches start from the Epic branch as soon as the contract is approved, without waiting for its merge. Merge order: Epic → back → front.
- A merge that only touches an `openspec/` folder (any level), `api/` or docs is not deployed. Each deploy moves the stories it delivers to Done; the Epic goes to Done with its last story.

## Skills (`.agents/skills/`, linked from `.claude/skills/`)
- `ship-epic`: the orchestrator (`ship epic APP-nn`, `archive epic APP-nn`).
- `openspec-jira-sync`, `openspec-acceptance-tests`: Jira and Xray around any OpenSpec change, at any level.
- `backend-acceptance-glue` (Cucumber), `frontend-acceptance-glue` (Playwright): how each side writes its acceptance tests.

## Contract first
- `api/openapi.yaml` is the only contract between back and front. Change it first, then implement both sides against it.
- Back and front sub-agents never change the contract on their own: if it does not hold, stop and ask.

## Back end (`backend/`, Spring Boot 4, Java 25)
- Layers: controller → service → repository (JPA). Schema and startup data: a new Liquibase changeset in `src/main/resources/db/changelog/changes/`, never edit an applied one.
- The database is H2 in memory, recreated at each start: data the app needs must come from a changeset.
- Writes on `/v1/**` need `Authorization: Bearer <ADMIN_TOKEN>`; reads are public.
- Tests: `./mvnw verify`.

## Front end (`frontend/`, Angular 22)
- Standalone components, signals, `inject()`, the new control flow (`@if`, `@for`). Types mirror the OpenAPI schemas.
- New pages are routed in `src/app/app.routes.ts` and linked from the sidebar in `src/app/app.html`.
- Look: a page follows `frontend/DESIGN.md` (skeleton, shared classes of `src/styles.css`); its own CSS is layout only.
- Tests: `npx ng test --watch=false`; end-to-end: `npx playwright test` against the running app.

## Acceptance tests = spec scenarios
- Every OpenSpec scenario gets exactly one automated test, linked to its Xray Test key:
  - back: a Cucumber scenario in `backend/src/test/resources/features/`, tagged `@APP-nn`;
  - front: a Playwright test in `frontend/e2e/` with `test.info().annotations.push({ type: 'test_key', description: 'APP-nn' })`.
- Never report a check as passed if it was not run: list it in the pull request instead.

## Never
- Never commit anything under `run/` (the CI produces the receipt and the photo there).
- Never commit secrets (`.env`, `.mcp.json`, tokens).
- Never archive an OpenSpec change before its pull request is merged; the Epic's change waits for its last story's merge.
