## Context

Spring Boot serves the Angular build and the CI files copied to `static/run/`, from one URL. `/actuator/info` already
exposes `live.since`. Only the links need a new API.

## Goals / Non-Goals

**Goals:** a contract small enough for both stories to be built in parallel; a page that still works when a CI file is missing.

**Non-Goals:** administration of the links; changes to the CI or to the files it produces.

## Decisions

### Contract: `GET /v1/talk-links`

- `200` with an array of `TalkLink`, sorted by `position` ascending. No parameter, no pagination: three links.
- Public, like the other reads on `/v1/**`. No write operation, so no `adminToken`.
- `TalkLink`: `label` (string, max 100), `url` (absolute URI, max 500), `position` (integer, from 1, unique). All required.
  No technical id: nothing refers to a single link, and `position` is a stable key for the display.
- An empty list is `[]` with status 200.

### QR codes are drawn by the front end

The contract carries the URL only. A QR code is a display of that URL: drawing it in the browser avoids an image
endpoint and a second source of truth. No external QR service is called, so the page works on the room's network.

### Run files are not in the contract

`/run/receipt.json` and `/run/selfie.json` are static files written by `scripts/make_receipt.py` and
`scripts/fetch_selfie.py`; `/actuator/info` belongs to Spring Boot Actuator. The front types mirror what those producers
write. Each source is loaded independently: a missing one never hides the others. The receipt's `startedAt`, `tests.back`,
`tests.front` and `diff` can be null. `startedAt` comes from Jira with an offset without a colon (`+0100`): the front must
parse it in every browser.

### Data

One new Liquibase changeset file, `002-talk-link.yaml`: the `talk_link` table and the three links of the Epic, positions 1 to 3.
`001-banner-message.yaml` is not edited.

### Ownership

| Story | Owns                                                                                    |
| ----- | --------------------------------------------------------------------------------------- |
| Back  | changeset, entity, repository, service, controller, Cucumber scenarios                  |
| Front | types, service, `/links` page, QR codes, photo, receipt, sidebar entry, Playwright tests |

## Risks / Trade-offs

- [Front merged before back: the page has no links] → merge order Epic → back → front; the page shows an error message.
- [QR code unreadable when projected] → dark on white, quiet zone, at least 240 px.
- [Receipt or photo absent locally and in the pull request CI] → handled as normal states; the tests stub the files.
