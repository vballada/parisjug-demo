## Context

One Spring Boot application serves the API and the Angular build. The CI already writes the receipt and the photo into the image under `/run/` and `StartupInfoContributor` already exposes `live.since`. Only the links have no source yet.

## Goals / Non-Goals

**Goals:** a contract both stories can implement in parallel; a page that works even when the CI files are absent (local runs).

**Non-Goals:** managing links through the API; changing the CI scripts, `/run/` files or `/actuator/info`.

## Decisions

### Contract: `GET /v1/talk-links`

- Operation `listTalkLinks`, no parameter, public like every read on `/v1/**`.
- `200`: a JSON array of `TalkLink`, lowest `position` first. An array rather than a wrapper object, as `GET /v1/banner-messages` does.
- `TalkLink`: `label` (string, max 100), `url` (string, `uri`), `position` (integer, from 1), all required. No technical id: nothing addresses a single link, and `position` is unique.
- No error status specific to the operation, no write operation: the links are release data.

### Data

- A new Liquibase changelog file `002-talk-link.yaml`, included in the master after `001`, creates `talk_link` and inserts the three links of the Epic. `001-banner-message.yaml` is not edited.
- Changeset ids `001-…` and `002-…` are already used inside `001-banner-message.yaml`: the new ones start at `003-`.
- The column types stay portable between H2 (local, CI) and Postgres (`JDBC_DATABASE_URL` in production).

### QR codes are generated in the browser

The front end encodes the `url` it received with a small npm library, as inline SVG. The code always matches the link, stays sharp when projected, and needs no external service on the conference network. Alternative rejected: a QR image in the API, which would put display concerns in the contract.

### The CI files are not in the contract

`/run/receipt.json` and `/run/selfie.json` are static files. Their producers are the reference: `scripts/make_receipt.py` and `scripts/fetch_selfie.py`. Fields the producers can leave null (`startedAt`, `runUrl`, `tests.back`, `tests.front`, `diff`) are optional on the page. `selfie.json` gives `file`, relative to `/run/`. Each source is loaded independently, so one missing file never hides the rest.

### Who owns what

| Item                                            | Story |
| ----------------------------------------------- | ----- |
| `talk_link` table and rows, `GET /v1/talk-links` | Back  |
| `/links` route, sidebar entry, page, QR codes   | Front |
| Photo, receipt and live time display            | Front |

## Risks / Trade-offs

- [The front is merged before the back] → the page says the links cannot be loaded. Merge order: Epic → back → front.
- [`/run/` files do not exist locally or in the CI tests] → the front tests stub them, with the fields their producers write.
- [A QR code too small or low in contrast on a projector] → large SVG, black on white with a quiet zone, whatever the page theme.
