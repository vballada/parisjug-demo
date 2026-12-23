# Tasks

## 1. Data

- [x] 1.1 Types mirroring the `TalkLink` schema and the CI files
- [x] 1.2 Service reading the links, the receipt, the photo and the live date
- [x] 1.3 Time to production and QR code helpers (`uqr`)

## 2. Page

- [x] 2.1 `TalkPage` component, following `DESIGN.md`
- [x] 2.2 Route `/links` in `app.routes.ts` and "Links" entry in `app.html`

## 3. Tests

- [x] 3.1 Unit tests of the page
- [x] 3.2 One Playwright test per scenario in `e2e/talk-page.spec.ts`, with its Xray Test key
- [x] 3.3 Checks: `npx ng test --watch=false`, `npx ng build`, `npx playwright test` against the app, screenshots looked at
