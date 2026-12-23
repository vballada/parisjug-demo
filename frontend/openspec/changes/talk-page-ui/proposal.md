# Proposal

Jira: APP-294

## Why

The audience of the talk needs the links in one place, readable from a seat, and a proof that the page was shipped live.

## What Changes

- A new `/links` page, opened from a "Links" entry in the sidebar.
- Each link of the talk with its label and a QR code of its URL.
- The photo attached to the Epic and the receipt of the run, when the CI produced them.

## Capabilities

### New Capabilities

- `talk-page`: the page of the talk: links, QR codes, photo and run receipt.

### Modified Capabilities

None.

## Impact

- `frontend/src/app/links/` (new), `app.routes.ts`, `app.html`, `e2e/talk-page.spec.ts`.
- Consumes `GET /v1/talk-links` of `api/openapi.yaml`, the static files `/run/receipt.json` and `/run/selfie.json`, and `/actuator/info`.
- New dependency: `uqr` (QR codes, no transitive dependency).
