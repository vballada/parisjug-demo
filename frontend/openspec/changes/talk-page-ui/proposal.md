Jira: APP-270

## Why

The Paris JUG audience needs the links of the talk within reach of their phone, and the proof that the page they look at was shipped during the talk.

## What Changes

- A `/links` page, opened from the sidebar: each link of the talk, clickable, with a large QR code.
- The photo attached to the Epic and the run receipt, when the CI produced them.
- A page that stays complete and clean without them.

## Capabilities

### New Capabilities

- `talk-page`: the links of the talk with their QR codes, the photo and the run receipt.

### Modified Capabilities

None.

## Impact

- `src/app/links/` (new), `app.routes.ts`, `app.html`, `e2e/talk-page.spec.ts`.
- Consumes `GET /v1/talk-links`, `/run/receipt.json`, `/run/selfie.json`, `/actuator/info`. The contract does not change.
- New dependency `qrcode`; for the tests only, `jsqr` and `pngjs` read the QR codes back.
