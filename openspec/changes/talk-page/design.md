## Context

The Spring Boot app serves the Angular build and the CI files under `/run/`. Unknown paths containing a
dot, such as a missing `/run/receipt.json`, answer 404 (`WebConfig`).

## Decisions

### Contract: `GET /v1/talk-links`

- Answers 200 with an array of `TalkLink` (`id` uuid, `title`, `url`, all required), in display order.
- Public: reads need no token. No write operation: the links are fixed for the talk.
- The display order is the array order; the order column is not exposed.
- No QR code in the API: it is display, computed by the front end from `url`.

### Data (back story)

- New changeset file `002-talk-link.yaml`, included in the master: table `talk_link` (`id` uuid, `title`
  varchar(100), `url` varchar(500), `display_order` int, unique; `position` is an SQL keyword) and the three links. H2 is recreated at each
  start, so the links must come from a changeset. Changeset ids start at 003 (001 and 002 are used).

### Page (front story)

- QR codes are generated in the browser, as SVG, with the small `qrcode-generator` library: no external
  service, sharp at any size, works offline. Dark on white with a quiet zone, whatever the page theme.
- Four independent reads; a failure of one hides or replaces its own block only.
- The CI files are outside the API contract. Their shapes are given by `scripts/make_receipt.py`
  (`startedAt`, `tests.back`, `tests.front`, `diff` can be null) and `scripts/fetch_selfie.py`
  (`{"file", "takenAt"}`, image at `/run/<file>`).
- Time to production = `live.since` (`/actuator/info`) minus the receipt's `startedAt`. `live.since` can
  be the text `starting`: treated as unknown.

## Ownership

| Item                                              | Owner       |
| ------------------------------------------------- | ----------- |
| `api/openapi.yaml`                                | Epic        |
| Table, links, entity to controller, Cucumber      | Back story  |
| Types, services, page, route, sidebar, Playwright | Front story |

## Risks / Trade-offs

- The two stories are built in parallel: the front tests stub the API from the contract examples.
- `live.since` changes at each restart of the app: the displayed time to production grows after a restart.
- Without a photo attached to the Epic at deploy time, the page shows no photo.
