Jira: APP-310

## Why

The Paris JUG audience needs one page with the useful links of the talk, and the proof that this page was shipped live during it.

## What Changes

- New public endpoint `GET /v1/talk-links`: the links of the talk, in display order.
- New page `/links`, reachable from the sidebar: each link with a QR code of its URL, the photo attached to the Epic, and the run receipt with the time from the Epic's start to production.

The receipt, the photo and `live.since` already exist (CI and `/actuator/info`): the page only reads them.

## Stories

| Side  | Jira summary                                          | Change           | Key       |
| ----- | ----------------------------------------------------- | ---------------- | --------- |
| Back  | [Back] Talk links API                                 | `talk-links-api` | APP-313   |
| Front | [Front] Links page with QR codes, photo and receipt   | `talk-page-ui`   | APP-314   |

### [Back] Talk links API

As a Paris JUG attendee, I want the links of the talk served by the application, so that the page always shows the right ones.

**Scope**: `GET /v1/talk-links` as described in `api/openapi.yaml`; a table and its startup data in a new Liquibase changeset.

**Acceptance criteria**

- Without authentication, the API returns the three links of the talk, in this order, each with its label and URL:
  1. OpenSpec documentation: `https://github.com/Fission-AI/OpenSpec`
  2. The demo repository: `https://github.com/vballada/parisjug-demo`
  3. The slides: `https://vballada.github.io/parisjug-slides/`
- The links are there as soon as the application starts, with no manual step.

**Out of scope**: creating, changing or deleting links through the API; QR codes (drawn by the page); the receipt and the photo.

### [Front] Links page with QR codes, photo and receipt

As a Paris JUG attendee, I want a page with the links of the talk and their QR codes, so that I can open them on my phone from my seat and see that the page was shipped during the talk.

**Scope**: page `/links` and its "Links" sidebar entry. It reads `GET /v1/talk-links`, `/run/receipt.json`, `/run/selfie.json` (and the image it names) and `/actuator/info`.

**Acceptance criteria**

- The sidebar has a "Links" entry that opens `/links`.
- Each link of the talk shows its label, opens its URL, and has a QR code of that URL, readable from the back of the room when projected.
- When a photo is available, the page shows it.
- When a receipt is available, the page shows the time from the start of the Epic to production as its main figure, with the main facts of the run (tests passed, tasks done, lines changed, pull requests).
- When the photo or the receipt is missing, its block is left out and the rest of the page still works.
- When the links cannot be loaded, the page says so instead of staying empty.

**Out of scope**: producing the receipt or the photo (CI); editing links.

## Impact

- `api/`: one new path, one new schema; nothing existing changes.
- `backend/`: new table, new read-only endpoint.
- `frontend/`: new page, route and sidebar entry; one small dependency to draw QR codes.
