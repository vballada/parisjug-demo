Jira: APP-75
Epic: APP-60

# Proposal

## Why

At the Paris JUG talk, attendees need the talk's links on their phones, and the audience should see that
the page was shipped live during the talk (Epic APP-60). The back story serves the links and their QR
codes, the CI produces the photo and the run receipt: this story shows them on one page.

## What Changes

- A new `/links` page, linked from the sidebar as "Links".
- A card per talk link, in the order the API gives: its title, its URL as a clickable link, and its QR
  code, large enough to be read from the back of the room when projected.
- The photo of the room named by the CI, with when it was taken; nothing (and no error) when there is none.
- The run receipt: Epic, Jira keys, commit, pull requests, back and front test counts, tasks done, diff
  size, a link to the CI run, when the work started and when it was built; a "no receipt available yet"
  message when there is none.
- "Live since", from the application info, when it is given.

## Capabilities

### New Capabilities

- `talk-page`: the `/links` page of the talk: its links and QR codes, the photo of the room, the run
  receipt and the live-since time.

### Modified Capabilities

None.

## Impact

- Front end only: new `src/app/links/` (types, service, component), `app.routes.ts`, `app.html`, unit
  tests, `e2e/talk-page.spec.ts`.
- Consumes, as `api/openapi.yaml` defines them (unchanged): `GET /v1/talk-links`,
  `GET /v1/talk-links/{id}/qr-code`, `GET /run/receipt.json`, `GET /run/selfie.json` and `/run/{file}`,
  `GET /actuator/info`.
- No new dependency (the QR codes are images served by the API).
