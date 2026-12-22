## 1. Page

- [x] 1.1 Types mirroring the `TalkLink` schema and the run files, and the service that reads them
- [x] 1.2 QR codes as SVG images with `qrcode`
- [x] 1.3 Talk page component: links, photo, receipt, each hidden when its source is missing
- [x] 1.4 Route `/links` in `app.routes.ts` and sidebar link in `app.html`

## 2. Tests

- [x] 2.1 Unit tests of the page and of the date handling
- [x] 2.2 Playwright test of each scenario in `e2e/talk-page.spec.ts`, with its Xray Test key

## 3. Checks

- [ ] 3.1 `npx ng test --watch=false` and `npx ng build`
- [ ] 3.2 `npx playwright test` against the full app
