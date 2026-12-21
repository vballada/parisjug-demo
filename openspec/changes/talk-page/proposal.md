Jira: APP-60

## Why

The Paris JUG audience needs one page to take away the talk: its useful links, readable from the back of
the room when the page is projected, and the proof that this very page was shipped live during the talk
(the photo attached to the Epic and the CI run receipt).

## What Changes

- A new public API resource: the talk links (`GET /v1/talk-links`), seeded at startup, and a QR code of
  each link's URL (`GET /v1/talk-links/{id}/qr-code`, SVG).
- The contract also documents, read-only, the files the front reads beside the API: `/run/receipt.json`,
  `/run/selfie.json` (+ the image it names), both written by the CI, and `/actuator/info` (`live.since`).
  Nothing changes in how they are produced or served.
- A new `/links` page in the Angular app, linked from the sidebar: the links with their QR codes, the
  photo, the run receipt and the live-since time.

## Stories

| Side  | Jira summary                                   | Story change                              | Key       |
| ----- | ---------------------------------------------- | ----------------------------------------- | --------- |
| Back  | [Back] Talk links API with QR codes            | `backend/openspec/changes/talk-links-api` | to create |
| Front | [Front] Talk page: links, QR codes and receipt | `frontend/openspec/changes/talk-page-ui`  | to create |

### [Back] Talk links API with QR codes

As a speaker, I want the useful links of the talk served by the API, each with a QR code of its URL,
so that the talk page shows them without a new front-end release.

**Scope**

- A `talk_link` table and its startup data in a new Liquibase changeset: the three links of the talk, in
  this order:
  1. OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  2. The demo repository: https://github.com/vballada/parisjug-demo
  3. The slides: https://vballada.github.io/parisjug-slides/
- `GET /v1/talk-links`: the links, ordered by position, public.
- `GET /v1/talk-links/{id}/qr-code`: an SVG QR code that encodes exactly the link's URL, public.

**Acceptance criteria**

- `GET /v1/talk-links` answers 200 with the three seeded links, in their position order, each with `id`,
  `title`, `url` and `position`, without authentication.
- `GET /v1/talk-links/{id}/qr-code` answers 200 with `Content-Type: image/svg+xml`, and the QR code
  decodes to exactly the link's URL.
- `GET /v1/talk-links/{id}/qr-code` for an unknown id answers 404.
- The QR code has a quiet zone and error correction level M or higher, so it reads from a projected
  screen.

**Endpoints built**: `GET /v1/talk-links`, `GET /v1/talk-links/{id}/qr-code`.

**Out of scope**: writing links through the API (create, update, delete): the three links come from the
changeset. The `/run/*` files and `/actuator/info`: they already exist and are not changed.

### [Front] Talk page: links, QR codes and receipt

As a Paris JUG attendee, I want a `/links` page with the talk's links, their QR codes, the photo of the
room and the run receipt, so that I can open the links from my phone and see that the page was shipped
live.

**Scope**

- A `/links` route, linked from the sidebar ("Links").
- A card per talk link, in the API order: its title, its URL as a link, and its QR code large enough to
  be read from the back of the room when projected.
- The photo named by `/run/selfie.json`, with when it was taken.
- The run receipt from `/run/receipt.json`: Epic, Jira keys, commit, pull requests, back and front test
  counts, tasks done, diff size, a link to the CI run, when the work started and when it was built.
- "Live since" from `/actuator/info` (`live.since`).

**Acceptance criteria**

- The sidebar has a "Links" entry that opens `/links`.
- The page shows each talk link (title, clickable URL) in the API order, each with its QR code image.
- When `/run/selfie.json` exists, the page shows the photo it names; when it is missing, there is no
  photo and no error.
- When `/run/receipt.json` exists, the page shows the receipt; when it is missing, the page says that
  no receipt is available yet, and the links still show.
- The page shows the live-since time when `/actuator/info` gives one.

**Endpoints consumed**: `GET /v1/talk-links`, `GET /v1/talk-links/{id}/qr-code` (as the `src` of an
image), `GET /run/receipt.json`, `GET /run/selfie.json` and the image it names, `GET /actuator/info`.

**Out of scope**: editing the links; generating QR codes in the browser (the API serves them).

## Capabilities

None at Epic level (`skip_specs: true`): the back story adds the `talk-links` API capability, the front
story the `talk-page` display capability, each with its requirements and scenarios.

## Impact

- `api/openapi.yaml`: new paths and schemas (this change).
- `backend/`: Liquibase changeset, `talk` package (entity, repository, service, controller), QR code
  generation (new dependency: ZXing core), Cucumber feature (back story).
- `frontend/`: `links` page, its service and types, route and sidebar link, Playwright tests (front
  story).
- No change to the CI, the Dockerfile or the `/run/*` scripts.
