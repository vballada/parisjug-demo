Jira: APP-130

# Proposal

## Why

The Paris JUG audience needs one page, shipped live during the talk, to get the talk's links from their seat
and to see the proof that the page was really built and deployed in front of them.

## What Changes

- A public API endpoint, `GET /v1/talk-links`, lists the talk's links, each with the QR code of its URL.
- A `/links` page, reachable from the sidebar, shows the links with large QR codes, the photo attached to the
  Epic, and the run receipt.
- Nothing existing changes: the banner API and its display stay as they are.

## Stories

| Side  | Jira summary          | Story change     | Key       |
| ----- | --------------------- | ---------------- | --------- |
| Back  | [Back] Talk links API | `talk-links-api` | APP-131   |
| Front | [Front] Talk page     | `talk-page-ui`   | APP-132   |

### [Back] Talk links API

As a Paris JUG attendee, I want the talk's links served by the API with a QR code for each,
so that the talk page can show them and I can open them from my phone.

**Scope**

- `GET /v1/talk-links`, as written in `api/openapi.yaml`: public, no authentication.
- The three links are startup data (new Liquibase changeset), in this order:
  1. OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  2. The demo repository: https://github.com/vballada/parisjug-demo
  3. The slides: https://vballada.github.io/parisjug-slides/
- The API generates the QR code of each link from its URL, as an SVG data URI.

**Acceptance criteria**

- Without authentication, the API returns the three links in the order above, with their label and URL.
- Each link carries a QR code image that decodes to exactly the URL of that link.

**Out of scope**: creating, updating or deleting links through the API; the page itself.

### [Front] Talk page

As a Paris JUG attendee, I want a page with the talk's links, the photo and the run receipt,
so that I can scan the links from the back of the room and see that the page was shipped live.

**Scope**

- Page `/links`, titled "Talk links", linked from the sidebar.
- Links and QR codes from `GET /v1/talk-links` (contract: `api/openapi.yaml`).
- Photo from `/run/selfie.json` and the image it names; receipt from `/run/receipt.json`; the time this version
  went live from `live.since` in `/actuator/info`. These are produced by the CI and the app, not by this story.

**Acceptance criteria**

- From the sidebar, the user opens the page and sees every link: label, clickable URL and QR code, in the API's order.
- The QR codes are large, dark on a white background, so that they can be scanned from a projected page.
- The photo attached to the Epic is shown when there is one.
- The receipt is shown: Jira keys, start and live times, commit, pull requests, tests passed, tasks done, diff size.
- When the photo or the receipt is missing, the links are still shown, without an error or an empty block.
- When the links cannot be loaded, the page says so.

**Out of scope**: producing the receipt or the photo; editing the links.

## Capabilities

None at this level (`skip_specs: true`): the requirements and scenarios are in the story changes.

## Impact

- `api/openapi.yaml`: one new path, one new schema (this change).
- `backend/`: new `demo.banner.talk` package, one Liquibase changeset, one library (ZXing core).
- `frontend/`: new `links` page, its route and sidebar link.
