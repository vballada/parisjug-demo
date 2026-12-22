Jira: APP-266

## Why

The Paris JUG audience needs one page with the useful links of the talk, readable from the back of the room, and the proof that this page was shipped live during the talk.

## What Changes

- A public endpoint, `GET /v1/talk-links`, serves the three links of the talk.
- A new page, `/links`, linked from the sidebar, shows each link with a QR code of its URL, the photo attached to the Epic and the run receipt.
- No change to the banner or its API.

## Stories

| Side  | Jira summary          | Story change     | Key       |
| ----- | --------------------- | ---------------- | --------- |
| Back  | [Back] Talk links API | `talk-links-api` | APP-269   |
| Front | [Front] Talk page     | `talk-page-ui`   | APP-270   |

### [Back] Talk links API

As a member of the Paris JUG audience, I want the links of the talk served by the API, so that the talk page always shows the right ones.

**Scope**

- Endpoint built: `GET /v1/talk-links`, as written in `api/openapi.yaml`.
- The links are stored in the database and loaded at startup by a Liquibase changeset:
  1. OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  2. The demo repository: https://github.com/vballada/parisjug-demo
  3. The slides: https://vballada.github.io/parisjug-slides/

**Acceptance criteria**

- `GET /v1/talk-links` answers 200 with the three links above (label, URL, position), lowest position first.
- The endpoint is public: no token is needed.

**Out of scope**

- Creating, updating or deleting links through the API.
- QR codes, the photo and the receipt (front story).

### [Front] Talk page

As a member of the Paris JUG audience, I want a page with the links of the talk and their QR codes, so that I can open them from my seat and see how the page was shipped.

**Scope**

- Page `/links`, with an entry in the sidebar.
- Endpoint consumed: `GET /v1/talk-links`, as written in `api/openapi.yaml`.
- Files consumed, produced by the CI: `/run/receipt.json`, `/run/selfie.json` and the image it names; `live.since` from `/actuator/info`.

**Acceptance criteria**

- The sidebar opens the page, which shows each link in the order of the API, clickable, with a QR code of its exact URL, large enough to be scanned from the back of the room when projected.
- The page shows the photo attached to the Epic.
- The page shows the run receipt: Epic and Jira keys, start time, live time and the duration between them, tests, tasks, lines changed, commit and a link to the CI run.
- Without a photo or a receipt (a local run, for example), the page still shows the links, with no broken image.

**Out of scope**

- Producing the receipt and the photo (the CI already does it).
- Editing the links.

## Capabilities

### New Capabilities

None at this level: the requirements and scenarios belong to the story changes.

### Modified Capabilities

None.

## Impact

- `api/openapi.yaml`: one new path and one new schema (this pull request).
- `backend/`: a new table and its data, a new read endpoint (back story).
- `frontend/`: a new page, a route, a sidebar link, a QR code library (front story).
