Jira: APP-218

# Proposal

## Why

The Paris JUG audience needs one page to open the talk's links from their seat, and to see the proof that this very page was shipped during the talk. Part of the Epic APP-214.

## What Changes

- A new `/links` page, "Talk", opened from a new sidebar entry.
- It lists the talk's links in the order they are served: label, clickable link and a large QR code of the URL.
- It shows the photo attached to the Epic, when there is one.
- It shows the run receipt: Epic and story keys, start and live times, test results, pull requests, commit and CI run.
- A missing photo or receipt is left out silently; links that cannot be loaded are reported on the page.

## Capabilities

### New Capabilities

- `talk-page`: the page that gives the audience the talk's links as QR codes, the photo and the run receipt.

### Modified Capabilities

None.

## Impact

- `src/app/talk/`: new page, service and types. `src/app/app.routes.ts` and `src/app/app.html`: route and sidebar entry.
- Consumes `GET /v1/talk-links` (`../api/openapi.yaml`, unchanged), `/run/receipt.json`, `/run/selfie.json` and its image, `/actuator/info`.
- New dependency `qrcode-generator`; new development dependencies `jsqr` and `pngjs`, to read the QR codes in the end-to-end tests.
