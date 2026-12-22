Jira: APP-214

## Why

The Paris JUG audience should leave the talk with its useful links, and see live that the page they are opening was specified, built, tested and deployed during the talk.

## What Changes

- A new public read endpoint, `GET /v1/talk-links`, serves the three links of the talk.
- A new `/links` page, linked from the sidebar, shows each link with a QR code of its URL, the photo attached to this Epic and the run receipt.
- The photo and the receipt are files the CI already produces (`/run/selfie.json` and the image it names, `/run/receipt.json`), and `/actuator/info` already gives `live.since`: the page only reads them.

Everything the Epic asks is covered. Nothing is left out.

## Stories

| Side  | Jira summary                                  | Story change     | Key       |
| ----- | --------------------------------------------- | ---------------- | --------- |
| Back  | `[Back] Serve the talk links`                 | `talk-links-api` | APP-217   |
| Front | `[Front] Talk page with links, photo, receipt` | `talk-page-ui`   | APP-218   |

### [Back] Serve the talk links

As a member of the Paris JUG audience, I want the talk's links served by the API, so that the talk page always shows the right ones.

**Scope**

- Endpoint built: `GET /v1/talk-links`, as defined in `api/openapi.yaml`.
- Data: a `talk_link` table and its three rows, in a new Liquibase changeset.

**Acceptance criteria**

- `GET /v1/talk-links` answers 200 without authentication.
- It returns exactly three links, ordered by position:
  1. OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  2. The demo repository: https://github.com/vballada/parisjug-demo
  3. The slides: https://vballada.github.io/parisjug-slides/
- Each link has a `label`, a `url` and a `position`.

**Out of scope**

- Creating, updating or deleting links through the API.
- QR codes, photo and receipt (front story and CI).

### [Front] Talk page with links, photo, receipt

As a member of the Paris JUG audience, I want one page with the talk's links as QR codes, the photo and the run receipt, so that I can open the links from my seat and see that the page was shipped during the talk.

**Scope**

- Page `/links`, with an entry in the sidebar.
- Endpoint consumed: `GET /v1/talk-links`, as defined in `api/openapi.yaml`.
- Files consumed, produced by the CI: `/run/receipt.json`, `/run/selfie.json` and the image it names. `live.since` comes from `/actuator/info`.

**Acceptance criteria**

- The sidebar has a link that opens the `/links` page.
- The page lists the links in the order of the API; each one shows its label, is clickable, and has a QR code that encodes exactly its URL.
- The QR codes are readable from the back of the room when the page is projected: large, dark on a white background, with a quiet zone.
- The photo named by `/run/selfie.json` is displayed.
- The run receipt shows the Epic and story keys, when the work started and when the version went live, the test results (back and front), the pull requests, the commit and a link to the CI run.
- When the photo or the receipt is missing, the rest of the page is still displayed, without a broken image or an error.
- When the links cannot be loaded, the page says so.

**Out of scope**

- Producing the receipt or the photo (CI).
- Editing the links.

## Impact

- `api/openapi.yaml`: one path and one schema added, nothing existing changed.
- `backend/`: new `talk_link` table, new read-only API.
- `frontend/`: new page, route and sidebar entry, and one npm dependency to generate QR codes.
