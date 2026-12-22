Jira: APP-74

# Proposal

Epic: APP-60 (talk page). Contract: `api/openapi.yaml` (`GET /v1/talk-links`, `GET /v1/talk-links/{id}/qr-code`).

## Why

The talk page must show the talk's useful links, each with a QR code the audience can scan from the
projected screen. Serving them from the API keeps the links as data: changing one needs a changeset, not a
new front-end release.

## What Changes

- New table `talk_link` and its three seed rows (fixed UUIDs, the contract's examples) in a new Liquibase
  changeset file `002-talk-link.yaml`, included after `001-banner-message.yaml`:
  1. OpenSpec documentation, https://github.com/Fission-AI/OpenSpec
  2. The demo repository, https://github.com/vballada/parisjug-demo
  3. The slides, https://vballada.github.io/parisjug-slides/
- `GET /v1/talk-links`: the links ordered by position, public.
- `GET /v1/talk-links/{id}/qr-code`: an SVG QR code encoding exactly the link's URL (error correction M,
  4-module quiet zone), public; 404 for an unknown id.
- New dependency: `com.google.zxing:core` (pinned version).
- Out of scope: writing links through the API; `/run/*` and `/actuator/info` (unchanged).

## Capabilities

### New Capabilities

- `talk-links`: the talk's useful links served by the API, and the QR code of each link's URL.

### Modified Capabilities

None.

## Impact

- Code: new package `demo.banner.talk` (entity, repository, service, controller).
- Data: new changeset file `backend/src/main/resources/db/changelog/changes/002-talk-link.yaml`, included in
  `db.changelog-master.yaml`; works on H2 (local, tests) and Postgres (production).
- Dependencies: `com.google.zxing:core` in `backend/pom.xml`.
- Security: none (reads are public; the admin-token interceptor already lets GET through).
- Tests: new Cucumber feature `talk-links.feature` and `TalkLinkSteps`.
