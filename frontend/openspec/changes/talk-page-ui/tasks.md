# Tasks

## 1. Data

- [ ] 1.1 Types: `TalkLink` mirroring the contract, and the shapes of the CI files and of `/actuator/info`
- [ ] 1.2 Service with the four reads

## 2. Page

- [ ] 2.1 QR code path from a URL, with the `qrcode-generator` library
- [ ] 2.2 Component: links with QR codes, photo, receipt, and their missing states
- [ ] 2.3 Route `/links` and sidebar entry "Links"

## 3. Tests

- [ ] 3.1 Unit tests: QR content, dates and duration, component states, sidebar entry
- [ ] 3.2 One Playwright test per scenario, with its Xray Test key

## 4. Checks

- [ ] 4.1 `npx ng test --watch=false` and `npx ng build` pass
- [ ] 4.2 Playwright passes against the full app
