---
name: frontend-acceptance-glue
description: "How acceptance tests are implemented in the front end of this repo (frontend/, Angular 22): Playwright tests in frontend/e2e/, one test per OpenSpec scenario carrying its Xray Test key as a test_key annotation, API responses stubbed from the contract with page.route, the Xray Generic Test definition, how to run them against the full app and what the CI needs. Use whenever a Playwright test is written, extended or debugged, and when openspec-acceptance-tests runs for a change in frontend/openspec/."
---

# Acceptance-test glue — front end

Front-end counterpart of the generic `openspec-acceptance-tests` skill: that one decides which scenarios
exist and which key traces them; this one says how they are implemented here. Reference: the banner test
(`frontend/e2e/banner.spec.ts`, Generic Xray Test APP-46).

## For the propose phase

- Xray Test type: **Generic**.
- `--definition`: `Playwright: frontend/e2e/<capability>.spec.ts > <scenario title>`.

## Rules

- One spec file per capability: `frontend/e2e/<capability>.spec.ts`; one `test()` per OpenSpec scenario,
  its title **copied from the scenario title** (Xray shows it next to the key).
- The **first line** of each test is its key, from `jira-tests.md`:
  `test.info().annotations.push({ type: 'test_key', description: 'APP-nn' });`
  The JUnit reporter turns it into a `test_key` property and the Xray import puts the result on that
  Test. No key → no annotation (the pull request lists the scenario as not linked).
- A test that is not an OpenSpec scenario (the 404 check in `banner.spec.ts`) has no `test_key`: leave
  such tests alone.
- Select by `data-testid` (`page.getByTestId(...)`), or by role and accessible name. Add the
  `data-testid` attributes the tests need to the component templates; never select by CSS class.
- Assert what the scenario's THEN says, with Playwright's web-first assertions (`toBeVisible`,
  `toHaveText`, `toContainText`, `toHaveAttribute`, `toHaveCount`). Never loosen one to go green.

## Stub what the story does not own

The front branch starts from the Epic branch, without the back-end code, and the `run/` files only exist
after a deploy. So a test **stubs, before `page.goto`**:

- every `/v1/**` call of the contract the page consumes, with `page.route`, the body built from the
  `example` values of `api/openapi.yaml` (the contract, never invented fields);
- the CI-produced files the page reads (`/run/receipt.json`, `/run/selfie.json` and the image they name),
  with the fields their producer writes (`scripts/make_receipt.py`, `scripts/fetch_selfie.py`).

Everything else (the app shell, routing, the banner) is the real app. A scenario about a missing or
failing source stubs it with `route.fulfill({ status: 404 })` or `500`.

```ts
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/v1/talk-links", (route) =>
    route.fulfill({
      json: [
        {
          label: "OpenSpec",
          url: "https://github.com/Fission-AI/OpenSpec",
          position: 1,
        },
      ],
    }),
  );
});

test("Talk page lists the links", async ({ page }) => {
  test.info().annotations.push({ type: "test_key", description: "APP-66" });

  await page.goto("/links");

  await expect(page.getByTestId("talk-link")).toHaveText(["OpenSpec"]);
});
```

## Running

Unit tests: `cd frontend && npx ng test --watch=false`.

End to end, against the full app (Spring Boot serving this front build), on port **8081** so that a
local app on 8080 is not disturbed:

```bash
cd frontend && npx ng build
rm -rf ../backend/src/main/resources/static && cp -R dist/frontend/browser ../backend/src/main/resources/static
cd ../backend && ./mvnw -B -q package -DskipTests
nohup java -jar target/backend-*.jar --server.port=8081 > /tmp/e2e-app.log 2>&1 & echo $! > /tmp/e2e-app.pid
curl -s --retry 60 --retry-delay 1 --retry-all-errors http://localhost:8081/actuator/health
cd ../frontend && E2E_BASE_URL=http://localhost:8081 npx playwright test
kill "$(cat /tmp/e2e-app.pid)"
```

In a git worktree, run `npm ci` in `frontend/` first. Locally Playwright uses the installed Chrome
(`channel: 'chrome'`). Not run (no Chrome, no Java) → say so in the pull request; never report it as
passed.

## CI constraints (do not change)

- `playwright.config.ts`: `testDir: './e2e'`, the `junit` reporter at `test-results/junit.xml` with
  `embedAnnotationsAsProperties: true`. The CI uploads that file and imports it into Xray, where each
  `test_key` lands on its Test.
- `baseURL` comes from `E2E_BASE_URL`: the CI runs the jar on 8080.
