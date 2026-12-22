# Tasks

## 1. Data

- [x] 1.1 Add `qrcode`, `@types/qrcode` and `jsqr` to package.json and package-lock.json; verify `npm ci` succeeds
- [x] 1.2 Create the types mirroring `TalkLink` and the run files, and `parseInstant` / the duration format; verify their unit tests cover `+0100` and `"starting"`
- [x] 1.3 Create `TalkPageService` with one call per source; verify it through the page's unit tests

## 2. Page

- [x] 2.1 Create the `QrCode` component (SVG, dark on white, quiet zone); verify its unit test
- [x] 2.2 Create the `Links` page: links, photo, receipt and their missing states; verify the unit tests cover each source failing alone
- [x] 2.3 Route `/links` in app.routes.ts and add the "Links" entry in app.html; verify app.spec.ts covers the entry

## 3. Acceptance and checks

- [x] 3.1 Write one Playwright test per scenario in e2e/talk-page.spec.ts with its Xray Test key; verify they pass against the full app
- [x] 3.2 Verify `npx ng test --watch=false` passes and `npx ng build` gives no warning
- [x] 3.3 Verify a desktop screenshot of `/links` is readable on a projector
