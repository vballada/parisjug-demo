# Tasks

## 1. Data

- [x] 1.1 Add the `TalkLink` type mirroring the contract and the types of the CI files (`npx ng build` compiles)
- [x] 1.2 Add the service that reads the links, the receipt, the photo and the live time (covered by the unit tests)
- [x] 1.3 Add the functions that compute the main figure and the facts of the receipt (covered by the unit tests)

## 2. Page

- [x] 2.1 Install `uqr`; `package-lock.json` changes for that package only
- [x] 2.2 Add the links page following `DESIGN.md`: links, QR codes, photo, receipt, notice (covered by the unit tests)
- [x] 2.3 Add the `/links` route and the "Links" sidebar entry (covered by the Playwright tests)

## 3. Tests

- [x] 3.1 Unit tests of the page and of the receipt functions; `npx ng test --watch=false` passes
- [x] 3.2 One Playwright test per scenario in `e2e/talk-page.spec.ts`, with its Xray Test key

## 4. Checks

- [x] 4.1 `npx ng build` and `npx playwright test` against the full app pass
- [x] 4.2 Look at the page as projected and as on a phone with `e2e/look.mjs`; nothing cut, empty or unstyled
