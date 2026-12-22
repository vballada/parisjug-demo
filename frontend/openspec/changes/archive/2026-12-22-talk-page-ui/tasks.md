# Tasks

## 1. Data

- [x] 1.1 Add the types in `src/app/talk-page/`: `TalkLink` mirrors the contract schema; photo, receipt and live info follow the Epic design. Verify: `npx ng build` compiles
- [x] 1.2 Add the service that reads the links, the photo, the receipt and the live time, with the Jira date normalised. Verify: unit tests cover the date and the `"starting"` value

## 2. Page

- [x] 2.1 Add the page component: links with QR codes, photo, receipt, error message, `data-testid` attributes. Verify: unit tests cover the full page, `null` receipt fields, missing files and failed links
- [x] 2.2 Add the `/links` route before `**` and the sidebar link. Verify: the `App` unit test finds "Talk links" in the navigation

## 3. Acceptance tests

- [x] 3.1 Write `e2e/talk-page.spec.ts`: one Playwright test per scenario, with its key from `jira-tests.md` and stubs from the contract. Verify: `npx playwright test` against the full app

## 4. Checks

- [x] 4.1 Run `npx ng test --watch=false`, `npx ng build` and `npx playwright test` together on the final code. Verify: all green
