# Tasks

## 1. Data

- [ ] 1.1 Types mirroring the `TalkLink` schema and the CI files
- [ ] 1.2 Service reading the links, the receipt, the photo and the live date
- [ ] 1.3 Time to production and QR code helpers (`uqr`)

## 2. Page

- [ ] 2.1 `TalkPage` component, following `DESIGN.md`
- [ ] 2.2 Route `/links` in `app.routes.ts` and "Links" entry in `app.html`

## 3. Tests

- [ ] 3.1 Unit tests of the page
- [ ] 3.2 One Playwright test per scenario in `e2e/talk-page.spec.ts`, with its Xray Test key
- [ ] 3.3 Checks: `npx ng test --watch=false`, `npx ng build`, `npx playwright test` against the app, screenshots looked at
