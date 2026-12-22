# Paris JUG demo — OpenSpec / JIRA / Xray, live

The live demo of the talk on **12 January 2027**. A small app is already in production before the talk;
during the talk, `ship epic APP-60` adds a new feature end to end: Jira → OpenSpec → two sub-agents →
tests → Xray → production. The `/links` page then shows a photo taken at the start of the talk and the
run receipt (start time, time to production, tests, tasks, lines changed).

```
backend/    Spring Boot 4 · Java 25 · JPA · Liquibase · H2 (in memory) · Cucumber
frontend/   Angular 22 · Vitest · Playwright
api/        openapi.yaml — the contract between back and front
openspec/   the Epic level: its OpenSpec change (scope, stories, contract decisions), no specs
backend/openspec/, frontend/openspec/   each side's specs (the existing state) and story changes
scripts/    Jira seed, selfie download, run receipt, Jira "deployed" comment
run/        produced by the CI only (receipt, photo), never committed
```

## Run it locally

```bash
cd frontend && npm ci && npx ng build && cd ..
rm -rf backend/src/main/resources/static && cp -R frontend/dist/frontend/browser backend/src/main/resources/static
cd backend && ./mvnw spring-boot:run          # http://localhost:8080
```

Front-end development with live reload: run the back end, then `cd frontend && npx ng serve` (proxy to :8080).

Tests: `cd backend && ./mvnw verify` · `cd frontend && npx ng test --watch=false` ·
end-to-end against a running app: `cd frontend && npx playwright test`.

## Setup checklist (personal accounts only)

| When | What | Who |
|---|---|---|
| Now | Public GitHub repo, push this code, then `git push origin demo-baseline` | you |
| Now | Render: create a **Web Service from an existing image** `ghcr.io/<you>/parisjug-demo:latest` (or the `render.yaml` Blueprint), plan Free, health check `/actuator/health`, env `ADMIN_TOKEN`; copy its **Deploy Hook URL** | you |
| Now | GitHub: make the `parisjug-demo` package public (Packages → Package settings) so Render can pull it | you |
| Now | Atlassian: free Jira Cloud site, Scrum or Kanban project with key **APP**, an API token | you |
| Now | MCP Jira for the agent: copy `.mcp.json.example` to `.mcp.json` (Claude Code) or `.vscode/mcp.json.example` to `.vscode/mcp.json` (Copilot), fill in your site and token | you |
| ~18 Dec | Start the **Xray Cloud** 30-day trial (it then runs until ~17 Jan), create an API key (Xray → Global settings → API Keys) | you |
| ~18 Dec | `python3 scripts/jira_seed.py baseline` then `python3 scripts/jira_seed.py epic` | you |
| Rehearsals | See "Reset between rehearsals" | you |

### GitHub secrets and variables

Settings → Secrets and variables → Actions:

| Name | Kind | Value |
|---|---|---|
| `RENDER_DEPLOY_HOOK_URL` | secret | the Render deploy hook |
| `JIRA_API_TOKEN` | secret | your personal Jira API token |
| `XRAY_CLIENT_ID`, `XRAY_CLIENT_SECRET` | secrets | the Xray API key |
| `APP_URL` | variable | `https://<your-service>.onrender.com` |
| `JIRA_BASE_URL` | variable | `https://<your-site>.atlassian.net` |
| `JIRA_EMAIL` | variable | your Atlassian account email |
| `DEMO_EPIC_KEY` | variable | `APP-60` (printed by `jira_seed.py epic`) |
| `JIRA_PROJECT_KEY` | variable | `APP` (optional) |

Each Jira, Xray or Render step is skipped until its secrets exist, so the pipeline is green from the first push.

## The pipeline (`.github/workflows/ci.yml`)

Pull requests and `main`: back tests (Cucumber) · front tests + build · full app + Playwright ·
`Tests green` (what a merge waits for) · results imported into Xray (Cucumber JSON by `@APP-nn` tag, JUnit by `test_key`).
Nothing is tested when only an `openspec/` folder, `api/`, the skills or docs changed (the Epic's pull request).
On `main`, when a pull request run of the last day already tested exactly the same app files, its results are reused
(`scripts/tested_run.sh`) and the deploy starts at once; otherwise all the tests run again.

`main` only: photo from the Epic · `run/receipt.json` · Docker image to GHCR · Render deploy hook ·
wait until `/actuator/info` shows the new commit · Jira comment "🚀 Deployed…" on the stories it delivers, moved to Done; the Epic goes to Done with its last story.
A merge that only touches an `openspec/` folder (any level), `api/` or docs (the Epic's pull request) is not deployed.
A run whose commit is older than another app change on `main` does not deploy either: the newer run ships both.

## On stage

1. Open the app (it wakes Render's free tier): the banner is there, `/links` shows **404**.
2. `ship epic APP-60 auto` (`auto`: no approval question, the contract is shown and approved, and the pull requests are merged once green), then take a selfie with the screen behind you and attach it to APP-60 (Jira mobile app).
3. The orchestrator writes the contract and opens the Epic pull request, then two sub-agents open two pull requests.
   Without `auto`, it stops for your approval of the Epic pull request first.
4. CI green → merge (by the orchestrator with `auto`: Epic → back → front) → one deploy. At the end: open `/links` (or scan the QR code on the last slide).

## Reset between rehearsals

```bash
git push --force origin demo-baseline:main     # back to the app as it was before the talk
python3 scripts/jira_seed.py epic --no-align   # a fresh Epic (APP-63, APP-66…): one Epic + 2 stories = 3 keys
gh variable set DEMO_EPIC_KEY --body APP-63    # the key printed above
```

On the day, create one more fresh Epic the same way. Its key will no longer be APP-60 after the rehearsals:
that is fine, neither the slides nor the QR code depend on it.

## The skills

They live in `.agents/skills/` (Copilot) and are linked from `.claude/skills/` (Claude Code):

| Skill | Does |
| --- | --- |
| `ship-epic` | The orchestrator: Epic change + contract → Epic PR → approval → [Back] and [Front] stories in Jira → two sub-agents in two git worktrees → two PRs. `archive epic APP-nn` after the last merge. |
| `openspec-jira-sync` | Story to *En cours* and its branch, the spec published in the story description, then commit, push and PR (`gh pr create`). Never Done, never a comment: the CI does that at deploy. |
| `openspec-acceptance-tests` | One Xray Test per scenario, created first (`scripts/xray_create_test.py`, Xray API) and linked to its story, then its key in the test. |
| `backend-acceptance-glue` | Cucumber: one `@APP-nn` scenario per OpenSpec scenario, MockMvc steps, `./mvnw verify`. |
| `frontend-acceptance-glue` | Playwright: one test per scenario with its `test_key`, API stubbed from the contract's examples. |
