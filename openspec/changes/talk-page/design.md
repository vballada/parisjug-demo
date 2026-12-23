# Design

## Context

See `proposal.md` for the motivation. The CI already writes the receipt (`scripts/make_receipt.py`) and the photo (`scripts/fetch_selfie.py`) into the image under `/run/`. Locally and in the CI tests these files do not exist: `/run/*.json` then answers 404.

## Goals / Non-Goals

**Goals:** a contract small enough for both stories to start at once; a page that holds when a CI file is missing.

**Non-Goals:** managing links through the API; describing the CI files in `api/openapi.yaml` (they are static files, not API operations).

## Decisions

### `GET /v1/talk-links`

- **Response**: 200, a JSON array of `TalkLink`, in display order. The order is part of the contract, so there is no position field to sort on.
- **`TalkLink`**: `id` (uuid), `label` (string, at most 100), `url` (uri, at most 500), all required. `id` gives the front end a stable key, as `BannerMessage` does.
- **Security**: none, reads are public. There is no write operation, so no admin case.
- **No QR code in the answer**: a QR code is a display of `url`. An image from the API would tie the contract to a size and a format, for no gain.

### Data

A new changeset file `002-talk-link.yaml`, included in `db.changelog-master.yaml`, creates `talk_link` (`id`, `label`, `url`, `position` unique) and inserts the three links. Changeset ids `001-…` and `002-…` are both used in the first file: the new ones start at `003-`. `position` stays internal and only drives the order.

### Files produced by the CI, read by the front end

| File                 | Shape                                                                                                                                                                                                       |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/run/selfie.json`   | `{ file, takenAt }`; the image is `/run/<file>`                                                                                                                                                             |
| `/run/receipt.json`  | `{ epic, jiraKeys[], startedAt, builtAt, commit, pullRequests[], runUrl, tests: { back, front }, tasks: { done, total }, diff }`; `back` and `front` are `{ passed, total }`; `diff` is `{ files, insertions, deletions }` |
| `/actuator/info`     | `live.since`: ISO instant, or the text `starting` while the app starts                                                                                                                                      |

- `epic`, `startedAt`, `runUrl`, `tests.back`, `tests.front` and `diff` can be `null`: leave the fact out.
- `startedAt` comes from Jira as `2027-01-12T19:00:00.000+0100`, with no colon in the offset; not every browser parses that, so normalise it first.
- The main figure is `live.since` − `startedAt`. Without a usable `live.since`, use `builtAt`; without `startedAt`, leave the figure out.
- Each source loads on its own: one that fails hides its block only. Failing links show a notice.

### QR codes in the browser

Use `uqr` (ESM, no dependency) to make an SVG data URL for the `.qr` image. `qrcode` is CommonJS, which the Angular build warns about; an online QR service would add an outside call in the middle of a talk. Keep a quiet zone around the code: scanners need it.

### Ownership

| Story | Owns                                                                                  |
| ----- | ------------------------------------------------------------------------------------- |
| Back  | table, startup data, repository, service, controller, Cucumber scenarios              |
| Front | types, services, `/links` page, sidebar entry, QR codes, photo, receipt, Playwright tests |

## Risks / Trade-offs

- [The front pull request is tested before the back is merged] → its tests stub `/v1/talk-links` from the contract example.
- [A long URL makes a dense QR code] → the three URLs are short; the page uses the shared `.qr` size.
- [The database is recreated at each start] → the links come from a changeset.
