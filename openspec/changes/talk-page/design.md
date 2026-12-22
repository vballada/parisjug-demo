## Context

The app serves a banner (`/v1/banner-messages`) and an Angular shell with one page. The CI already writes `run/receipt.json`, `run/selfie.json` and the photo into the image, served under `/run/`; `/actuator/info` already gives `live.since`. Nothing shows them yet.

## Goals / Non-Goals

**Goals:** one contract that lets both stories start at once; a page that still works when the run files are missing.

**Non-Goals:** writing links through the API; changing how the CI produces the receipt or the photo.

## Decisions

### `GET /v1/talk-links`

- 200 with an array of `TalkLink`, sorted by `position`, lowest first. Public, like every read; no parameters, no pagination (three links).
- `TalkLink` = `label` (at most 100 characters), `url`, `position` (from 1, unique), all required. No `id`: nothing addresses a single link, and `position` is unique.
- No write operation: the links are fixed for the talk.

### QR codes are drawn by the front end

The contract carries only the URL. The browser generates the QR code from it, as SVG so that it stays sharp when projected. Alternatives: an SVG in the API response (mixes display with data), an online QR service (a third-party dependency on stage).

### Run files stay out of the contract

`/run/receipt.json` and `/run/selfie.json` are static files made by the CI, not API operations. Shapes, from `scripts/make_receipt.py` and `scripts/fetch_selfie.py`:

- receipt: `epic`, `jiraKeys[]`, `startedAt`, `builtAt`, `commit`, `pullRequests[]`, `runUrl`, `tests.back` and `tests.front` (`{passed, total}` or null), `tasks` (`{done, total}`), `diff` (`{files, insertions, deletions}` or null). `epic`, `startedAt` and `runUrl` can be null.
- selfie: `{file, takenAt}`; the image is `/run/<file>`.

A missing file answers 404: the page hides that part. The live time is `live.since` of `/actuator/info`, which is the text `starting` until the app is ready.

### Data

A new Liquibase changeset file, `002-talk-link.yaml`, creates the `talk_link` table and inserts the three links. Applied changesets are not edited.

### Ownership

- Back story: the changeset, entity, repository, service and controller of the endpoint.
- Front story: the types, services, page, route, sidebar link and QR codes.

## Risks / Trade-offs

- The front story is built before the endpoint exists → its tests stub the API from the contract's example; the front branch merges the back branch before its pull request when it is ready.
- The two dates of the receipt come from Jira and from the app, in different formats (`+0100` and `Z`) → the front parses both.
- A QR code too dense to scan from afar → large codes, dark on a white background with a quiet zone.
