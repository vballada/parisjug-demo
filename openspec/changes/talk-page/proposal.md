Jira: APP-171

## Why

The Paris JUG audience needs one page with the links of the talk, and the talk needs a visible proof that the
feature was specified, built and shipped live.

## What Changes

- New public endpoint `GET /v1/talk-links`, filled at startup with the three links of the talk.
- New `/links` page: each link with a QR code readable from the back of the room, the photo attached to the
  Epic, and the receipt of the run that shipped the page.
- New "Links" entry in the sidebar.

## Stories

| Side  | Jira summary                                       | Story change                                       | Key       |
| ----- | -------------------------------------------------- | -------------------------------------------------- | --------- |
| Back  | [Back] Talk links API                              | `backend/openspec/changes/talk-links-api`          | to create |
| Front | [Front] Talk page with QR codes, photo and receipt | `frontend/openspec/changes/talk-page-ui`           | to create |

### [Back] Talk links API

As a Paris JUG attendee, I want the application to serve the useful links of the talk, so that the talk page can show them.

**Scope**

- Endpoint built: `GET /v1/talk-links` (contract: `api/openapi.yaml`).
- The links are stored in the database and inserted at startup by a Liquibase changeset.

**Acceptance criteria**

- `GET /v1/talk-links` answers 200 without authentication, with the label, the URL and the position of each link.
- After a fresh start, it returns exactly these three links:
  - OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  - The demo repository: https://github.com/vballada/parisjug-demo
  - The slides: https://vballada.github.io/parisjug-slides/
- The links are sorted by position, whatever the order they were stored in.

**Out of scope**

- Creating, updating or deleting links through the API.
- QR codes (drawn by the front end), the receipt and the photo (files produced by the CI).

### [Front] Talk page with QR codes, photo and receipt

As a Paris JUG attendee, I want a page with the links of the talk as QR codes, the photo and the run receipt, so that I can open the links from my seat and see that the page was shipped live.

**Scope**

- New page `/links`, opened from a "Links" entry in the sidebar.
- Endpoint consumed: `GET /v1/talk-links` (contract: `api/openapi.yaml`).
- Files consumed, produced by the CI: `/run/receipt.json`, `/run/selfie.json` and the image it names; `live.since` from `/actuator/info`.

**Acceptance criteria**

- The sidebar has a "Links" entry that opens `/links`.
- Each link is shown in the order of the API, with its label, its clickable URL and a QR code that encodes exactly this URL.
- The QR codes are readable from the back of the room when projected: dark on a white background with a quiet zone, at least 240 px wide on a desktop screen.
- The photo is shown when `/run/selfie.json` exists; without it, the page shows no photo and no broken image.
- The receipt shows the Epic key, the start time, the live time, the time from start to live, the commit, the tests passed / total (back and front), the OpenSpec tasks done / total and the link to the CI run.
- Without `/run/receipt.json`, the page says that the receipt is not available yet and still shows the links.
- When the links cannot be loaded, the page says so and still shows the photo and the receipt.

**Out of scope**

- Editing the links; producing the receipt or the photo (the CI does it).

## Impact

- `api/`: one new path, one new schema; no existing operation changes.
- `backend/`: one table with its startup data, one read endpoint.
- `frontend/`: one route, one sidebar entry, one page; a QR code library that draws in the browser.
