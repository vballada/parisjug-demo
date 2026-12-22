Jira: APP-249

## Why

The Paris JUG audience needs one page, readable from the back of the room, with the useful links of the
talk and the proof that this page was shipped live: the photo taken at the start and the run receipt.

## What Changes

- New public endpoint `GET /v1/talk-links`: the links of the talk, in display order.
- New page `/links`, opened from the sidebar: links with their QR codes, photo, run receipt.

## Stories

| Side  | Jira summary                          | Story change     | Key       |
| ----- | ------------------------------------- | ---------------- | --------- |
| Back  | [Back] Talk links API                 | `talk-links-api` | to create |
| Front | [Front] Links page with photo and receipt | `talk-page-ui`   | to create |

### [Back] Talk links API

As a member of the audience, I want the links of the talk served by the API, so that the page always shows the right ones.

**Scope**: `GET /v1/talk-links` as in `api/openapi.yaml`; a `talk_link` table and its three links, in a new Liquibase changeset.

**Acceptance criteria**

- Anyone can read the links, without a token.
- The three links are returned in this order, each with its id, title and URL:
  1. OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  2. The demo repository: https://github.com/vballada/parisjug-demo
  3. The slides: https://vballada.github.io/parisjug-slides/

**Out of scope**: creating, changing or deleting links through the API; the receipt and the photo (produced by the CI).

### [Front] Links page with photo and receipt

As a member of the audience, I want a page with the links, their QR codes, the photo and the run receipt, so that I can open the links from my seat and see that the page was shipped live.

**Scope**: page `/links` and its sidebar link. It reads `GET /v1/talk-links` (`api/openapi.yaml`), `/run/receipt.json`, `/run/selfie.json` with the image it names, and `/actuator/info` (`live.since`).

**Acceptance criteria**

- The sidebar has a "Links" entry that opens `/links`.
- Each link shows its title, its clickable URL and a QR code of exactly that URL, large, dark on a white background, readable when projected.
- The photo is shown when the CI has produced one.
- The receipt shows the start time, the live time and the time between them, the tests passed (back and front), the tasks done, the lines changed and the commit.
- A missing photo, receipt or receipt value never breaks the page: the rest stays visible.
- When the links cannot be loaded, the page says so and still shows the photo and the receipt.

**Out of scope**: producing the receipt and the photo (the CI does); editing the links.

## Impact

- Epic: `api/openapi.yaml`, `openspec/`.
- Back story: `backend/` (new `demo.banner.link` package, changeset `002-talk-link.yaml`).
- Front story: `frontend/` (new `links` page, route, sidebar link, a QR code library).
