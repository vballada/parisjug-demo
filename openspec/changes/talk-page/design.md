## Context

Spring Boot serves the API, the Angular build and the CI files under `/run/`. `/run/*` and `/actuator/info` exist already and are not part of `api/openapi.yaml`.

## Decisions

### `GET /v1/talk-links`

- `200` with an array of `TalkLink` (`label`, `url`, both required), in display order. Public, like every read. No parameter, no other status.
- No `id` nor position in the response: nothing consumes them, and the order of the array is the display order.
- No write endpoint: the Epic asks for none.

### QR codes are drawn by the front end

They are a display of `url`, so the contract does not carry them. The page draws them in the browser as SVG (sharp at any projected size), with the `uqr` npm package (ES module, no dependency), never with an online service: the page must work on a poor network. Shown with the `.qr` class as an `<img>` with a data URI, keeping the white quiet zone.

### Data

New changeset file `backend/src/main/resources/db/changelog/changes/002-talk-link.yaml`, included in the master file: table `talk_link` (`id` uuid, `label`, `url`, `display_order`) and its three rows. Changeset ids must not reuse `002-seed-banner-message`.

### CI files read by the page

Any of them may be missing (404, always the case locally): its block is left out.

- `/run/selfie.json`: `{"file": "selfie.jpg", "takenAt": "2027-01-12T19:42:10.000+0100"}`; the image is `/run/<file>`.
- `/run/receipt.json` (written by `scripts/make_receipt.py`):
  `{"epic": "APP-1", "jiraKeys": ["APP-1"], "startedAt": "2027-01-12T19:30:00.000+0100", "builtAt": "2027-01-12T18:41:00Z", "commit": "abc1234", "pullRequests": [1, 2, 3], "runUrl": "https://…", "tests": {"back": {"passed": 5, "total": 5}, "front": {"passed": 7, "total": 7}}, "tasks": {"done": 20, "total": 20}, "diff": {"files": 24, "insertions": 812, "deletions": 9}}`.
  `epic`, `startedAt`, `runUrl`, `tests.back`, `tests.front` and `diff` can be `null`: the fact is then left out.
- `/actuator/info`: `live.since`, an ISO date, or the text `starting`.
- Main figure = `live.since` − `startedAt`; without a valid `live.since`, `builtAt` − `startedAt`; without `startedAt`, no main figure.
- Jira dates have an offset without a colon (`+0100`): parse them in a way that works in every browser.

## Ownership

- Back story: changeset, entity, repository, service, controller, Cucumber scenarios.
- Front story: types, service, page, route, sidebar entry, QR codes, Playwright tests (API stubbed from the contract's example).

## Risks

- The front story is built before the endpoint exists on its branch → its tests stub the endpoint from the contract.
- The app restarts later (new instance) → `live.since` moves and the main figure grows. Accepted: the page is read right after the deploy.
