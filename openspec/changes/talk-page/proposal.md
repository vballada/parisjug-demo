Jira: APP-280

# Proposal

## Why

The Paris JUG audience needs one page to leave the talk with: the useful links, readable from the back of the room, and the proof that this very page was shipped live during the talk.

## What Changes

- A new public endpoint, `GET /v1/talk-links`, serves the three links of the talk.
- A new `/links` page, reachable from the sidebar, shows each link with a QR code of its URL, the photo attached to the Epic and the run receipt.
- The photo and the receipt are files the CI already produces (`/run/selfie.json`, `/run/receipt.json`); `/actuator/info` already gives `live.since`. No endpoint is added for them.

## Stories

| Side  | Jira summary                                                  | Story change     | Key       |
| ----- | ------------------------------------------------------------- | ---------------- | --------- |
| Back  | [Back] Talk links API                                         | `talk-links-api` | APP-293   |
| Front | [Front] Talk page with links, QR codes, photo and run receipt | `talk-page-ui`   | APP-294   |

### [Back] Talk links API

As a member of the Paris JUG audience, I want the links of the talk served by the application, so that the talk page always shows the right ones.

**Scope**

- A `talk_link` table created and filled by a new Liquibase changeset.
- The read-only endpoint `GET /v1/talk-links`, as described in `api/openapi.yaml`.

**Acceptance criteria**

- `GET /v1/talk-links` answers 200 without authentication.
- It returns exactly these links, in this order, each with an id, a label and a URL:
  1. OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  2. The demo repository: https://github.com/vballada/parisjug-demo
  3. The slides: https://vballada.github.io/parisjug-slides/
- The links are there as soon as the application starts, with no manual step.

**Endpoint built**: `GET /v1/talk-links`

**Out of scope**: creating, changing or deleting links through the API; QR codes (made by the front end); the receipt and the photo (made by the CI).

### [Front] Talk page with links, QR codes, photo and run receipt

As a member of the Paris JUG audience, I want a page with the links of the talk, their QR codes, the photo and the run receipt, so that I can open the links from my seat and see that the page was shipped live.

**Scope**

- The `/links` page and its entry in the sidebar.
- The QR codes, generated in the browser from the URL of each link.
- The photo and the run receipt, read from the files the CI produces.

**Acceptance criteria**

- The sidebar has a "Links" entry that opens `/links`.
- Each link of the talk is shown in the order received, with its label, opening its URL.
- Each link has a QR code that encodes exactly its URL, large enough to be read from the back of the room when the page is projected.
- The photo attached to the Epic is shown when there is one; without a photo, its block is left out.
- The run receipt shows, as its main figure, the time from the start of the Epic to the page being live, then the facts of the run: tests passed, tasks done, pull requests, size of the change, commit and a link to the CI run. A missing fact is left out.
- Without a receipt, its block is left out and the links are still shown.
- When the links cannot be loaded, the page says so.

**Endpoint consumed**: `GET /v1/talk-links` (and the files `/run/receipt.json`, `/run/selfie.json` with the image it names, and `/actuator/info` for `live.since`)

**Out of scope**: editing the links; producing the receipt or the photo (the CI does).

## Impact

- `api/`: one new path, one new schema; nothing existing changes.
- `backend/`: a new package and a new Liquibase changeset.
- `frontend/`: a new page, its route, its sidebar entry, one small QR code dependency.
- CI, `scripts/`, `run/`: no change.
