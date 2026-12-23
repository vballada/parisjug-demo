Jira: APP-314

# Proposal

## Why

Attendees want to open the links of the talk on their phone from their seat, and to see that the page itself was shipped during the talk.

## What Changes

- New page `/links`, with a "Links" entry in the sidebar.
- Each link of the talk with its label and a QR code of its URL.
- The photo and the receipt of the run (time from the start of the Epic to production, main facts), each left out when missing.
- A message when the links cannot be loaded.

## Capabilities

### New Capabilities

- `talk-page`: the page with the links of the talk, their QR codes, the photo and the receipt.

### Modified Capabilities

None.

## Impact

- `src/app/talk-page/` (new), `src/app/app.routes.ts`, `src/app/app.html`, `e2e/talk-page.spec.ts` (new).
- New dependency: `uqr` (QR codes drawn in the browser).
- Reads `GET /v1/talk-links` (contract, delivered by the back story), `/run/receipt.json`, `/run/selfie.json` and `/actuator/info`.
