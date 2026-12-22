Jira: APP-253

# Proposal

## Why

The audience needs the useful links of the talk on one page, readable from their seat, with the proof that this page was shipped live.

## What Changes

- New page `/links`, opened from a "Links" entry of the sidebar.
- Each link is shown with its title, its URL and a large QR code of that URL.
- The photo and the run receipt produced by the CI are shown when they exist.
- Each block stands alone: a missing source never hides the others.

## Capabilities

### New Capabilities

- `talk-page`: the page with the talk links, their QR codes, the photo and the run receipt.

### Modified Capabilities

None.

## Impact

- `frontend/src/app/`: new `links/` folder, one route, one sidebar entry.
- New dependency `qrcode-generator`; new dev dependency `jsqr` (decodes the QR codes in the unit tests).
- Reads `GET /v1/talk-links`, `/run/receipt.json`, `/run/selfie.json` and its image, `/actuator/info`. No contract change.
