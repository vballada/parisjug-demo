# Rules for coding agents

This repo is the live demo of the Paris JUG talk "OpenSpec / JIRA / Xray workflow".
One deployable: the Spring Boot app (`backend/`) serves the Angular build (`frontend/`).

## Workflow
- Every change goes through OpenSpec: explore → propose → apply → archive (`openspec/`).
- The Jira key of the story is written in the change's `proposal.md` (`Jira: APP-nn`) and in the branch name (`APP-nn-short-name`).
- One pull request per story; its title starts with the Jira key.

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
- Tests: `npx ng test --watch=false`; end-to-end: `npx playwright test` against the running app.

## Acceptance tests = spec scenarios
- Every OpenSpec scenario gets exactly one automated test, linked to its Xray Test key:
  - back: a Cucumber scenario in `backend/src/test/resources/features/`, tagged `@APP-nn`;
  - front: a Playwright test in `frontend/e2e/` with `test.info().annotations.push({ type: 'test_key', description: 'APP-nn' })`.
- Never report a check as passed if it was not run: list it in the pull request instead.

## Never
- Never commit anything under `run/` (the CI produces the receipt and the photo there).
- Never commit secrets (`.env`, `.mcp.json`, tokens).
- Never archive an OpenSpec change before its pull request is merged.
