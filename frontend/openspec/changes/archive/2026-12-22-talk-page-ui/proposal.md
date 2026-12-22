Jira: APP-132

# Proposal

## Why

At the end of the talk, attendees want its links on their phone, and a proof that the page was shipped live.
The app has no page for this yet. Epic: APP-130.

## What Changes

- New page "Talk links" at `/links`, linked from the sidebar.
- It lists the talk's links in order, each with its label, its URL and a large QR code.
- It shows the photo attached to the Epic, when there is one.
- It shows the run receipt, when there is one: what was shipped, when, and with which checks.
- A missing photo or receipt is left out. Links that cannot be loaded give a message.

## Capabilities

### New Capabilities

- `talk-page`: the page with the talk's links, the photo and the run receipt.

### Modified Capabilities

None.

## Impact

- `frontend/src/app/talk-page/` (new), `app.routes.ts`, `app.html`, `frontend/e2e/talk-page.spec.ts` (new).
- Reads `GET /v1/talk-links` (contract unchanged), `/run/selfie.json`, `/run/receipt.json` and `/actuator/info`.
- No new dependency.
