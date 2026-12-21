# Tasks

## 1. Types and service

- [ ] 1.1 Create `src/app/links/talk-page.models.ts` with `TalkLink`, `TestCount`, `RunReceipt`, `Selfie`, `AppInfo` mirroring the schemas of `api/openapi.yaml` (nullable fields as `T | null`); verify `npx ng build` compiles
- [ ] 1.2 Create `src/app/links/talk-page.service.ts` (`links()`, `receipt()`, `selfie()`, `info()`, `qrCodeUrl(id)`, `photoUrl(file)`) and its unit test `talk-page.service.spec.ts` checking each URL with `HttpTestingController`; verify `npx ng test --watch=false` passes

## 2. Talk page component

- [ ] 2.1 Create the `Links` component (`links.ts`, `links.html`, `links.css`): link cards with title, URL link and QR image; photo with its time; receipt fields or "No receipt available yet"; live-since; `data-testid` on each element the tests read
- [ ] 2.2 Unit test `links.spec.ts`: links in API order with QR `src`, receipt shown, missing receipt message, no photo on 404, live-since hidden for `"starting"`; verify `npx ng test --watch=false` passes

## 3. Routing and navigation

- [ ] 3.1 Add the `links` route (title `Links · My App`) before `'**'` in `src/app/app.routes.ts` and the "Links" sidebar entry in `src/app/app.html`; extend `app.spec.ts` to check the "Links" entry; verify `npx ng test --watch=false` passes

## 4. Acceptance tests

- [ ] 4.1 Write `e2e/talk-page.spec.ts`: one Playwright test per scenario of `specs/talk-page/spec.md`, titled as the scenario, first line its `test_key` from `jira-tests.md`, stubbing `/v1/talk-links`, the QR images, `/run/receipt.json`, `/run/selfie.json`, the photo and `/actuator/info` from the contract examples (404 for the missing cases)

## 5. Checks

- [ ] 5.1 `npx ng test --watch=false` and `npx ng build` pass
- [ ] 5.2 Playwright passes against the full app on port 8081 (frontend-acceptance-glue § Running)

## Workflow follow-up

- Archive the change after its pull request is merged.
