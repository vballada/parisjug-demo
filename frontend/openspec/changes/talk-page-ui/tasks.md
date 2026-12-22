# Tasks

## 1. Data

- [x] 1.1 Add `qrcode-generator` (and `jsqr`, `pngjs` for the tests) and verify `npm ci` succeeds with the updated lock file
- [x] 1.2 Add the `TalkLink` type mirroring the contract schema, the types of the CI files and of the live information, and the service that reads the four sources; verify with unit tests on the URLs called
- [x] 1.3 Add the date parsing that accepts the Jira offset format and verify with unit tests

## 2. Page

- [x] 2.1 Add the `app-qr-code` component (SVG, black on white, quiet zone of 4 modules) and verify its matrix and margins with unit tests
- [x] 2.2 Add the talk page (links, photo, receipt, message when the links fail) and verify with unit tests that each source fails independently
- [x] 2.3 Add the `/links` route before the `**` route and the "Talk" sidebar link; verify with the shell unit test

## 3. Acceptance and checks

- [x] 3.1 Write `e2e/talk-page.spec.ts`, one Playwright test per scenario with its Xray Test key, plus a check that a phone screen has no horizontal overflow; verify each scenario title has its test
- [x] 3.2 Run `npx ng test --watch=false` and `npx ng build`: both succeed without a new warning
- [x] 3.3 Run `npx playwright test` against the full app: every test passes
