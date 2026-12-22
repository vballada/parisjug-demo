# Design

## Context

See `proposal.md` for the motivation. The app has one API resource (banner messages) and one page. The CI copies
`run/` into the static files of the image, so `/run/*` is served by Spring Boot in production; a missing file
answers 404 (`WebConfig` never falls back to `index.html` for a path with a dot). `/actuator/info` already gives
`live.since`.

## Goals / Non-Goals

**Goals:** one small read endpoint the front can be built against, in parallel, from its example alone.

**Non-Goals:** an admin API for links; putting the CI's files or the actuator behind the contract.

## Decisions

### `GET /v1/talk-links` → 200, array of `TalkLink`

- Public, like every read on `/v1/**`. Returns the full list in display order; the order itself is not a field.
  No paging: three links. An empty array is valid.
- `TalkLink`: `id` (uuid), `label` (max 100), `url` (absolute URI, max 500), `qrCode`, all required.

### The QR code is a field: an SVG data URI

`qrCode` is `data:image/svg+xml;base64,…`, usable directly as an `<img>` source. The back end generates it from
`url` on read, with `com.google.zxing:core` (encoder only; the SVG is written from the matrix), error correction
level M, a 4-module quiet zone, black on white.

- Why SVG: sharp at any size, which a projected page needs.
- Why the back end: the QR code always matches the URL, and it can be tested by decoding it.
- Rejected: a second endpoint `/v1/talk-links/{id}/qr-code` (one more request per link and a 404 case, no gain);
  generating it in the browser (a front-end library, and no server-side proof that it matches).
- Rejected: storing the QR code in the database (it can drift from the URL).

### Data

New changelog file `002-talk-link.yaml`, included in the master file: table `talk_link` (`id` uuid, `label`
varchar(100), `url` varchar(500), `display_order` int, unique) and its three rows. `display_order` drives the order and is not exposed.
The existing changesets are not edited.

### CI files, outside the contract

The page reads them as they are; each one may be missing (404), always so on a local run.

- `/run/selfie.json`: `{"file": "selfie.jpg", "takenAt": "…"}`, the image being `/run/<file>`.
- `/run/receipt.json` (`scripts/make_receipt.py`): `epic`, `jiraKeys[]`, `startedAt`, `builtAt`, `commit`,
  `pullRequests[]`, `runUrl`, `tests.back` and `tests.front` (`{passed, total}`), `tasks` (`{done, total}`),
  `diff` (`{files, insertions, deletions}`). `epic`, `startedAt`, `runUrl`, `tests.back`, `tests.front` and `diff`
  may be `null`: the page leaves out the line.
- `startedAt` and `takenAt` come from Jira as `2026-12-22T15:59:45.000+0100` (no colon in the offset), which not
  every browser parses: normalise before `new Date`.
- `/actuator/info`: `live.since`, an ISO instant, or `"starting"`.

### What each story owns

- Back: changeset, entity, repository, service, controller, QR code generation, Cucumber tests.
- Front: types, service, page, route, sidebar link, unit and Playwright tests (API stubbed from the contract).

## Risks / Trade-offs

- [The front is merged before the back] → the page shows its "links cannot be loaded" state. Merge order: Epic → back → front.
- [A QR code unreadable when projected] → SVG, quiet zone, white background whatever the theme, large display size.
- [The receipt or photo is missing] → the page shows the links without them.
