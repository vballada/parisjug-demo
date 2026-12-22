Jira: APP-175

# Proposal

## Why

The attendees need the links of the talk without typing them, and a proof that the page they look at was shipped during the talk. Part of Epic APP-171.

## What Changes

- New page `/links`, opened from a "Links" entry in the sidebar.
- Each link of the talk with its label, its clickable URL and a QR code readable from the back of the room.
- The photo taken during the talk, when there is one.
- The run receipt: Epic, start and live times, duration, commit, tests, tasks and CI run.
- Each part still shows when another one is missing.

## Capabilities

### New Capabilities

- `talk-page`: the page with the links of the talk as QR codes, the photo and the run receipt.

### Modified Capabilities

None.

## Impact

- `src/app/links/` (new), `src/app/app.routes.ts`, `src/app/app.html`, `e2e/talk-page.spec.ts`.
- Consumes `GET /v1/talk-links` (`../api/openapi.yaml`), `/run/receipt.json`, `/run/selfie.json` and `/actuator/info`.
- New runtime dependency `qrcode`; new dev dependencies `@types/qrcode` and `jsqr` (the tests decode the QR codes).
