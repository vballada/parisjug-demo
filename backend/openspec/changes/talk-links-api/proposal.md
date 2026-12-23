# Proposal

Jira: APP-293

## Why

The talk page needs the links of the talk. Served by the application, they are always the right ones, with no copy kept in the front end. Epic: APP-280.

## What Changes

- New read-only endpoint `GET /v1/talk-links`, public, as described in `api/openapi.yaml`.
- New `talk_link` table, created and filled with the three links of the talk by a Liquibase changeset.

Out of scope: creating, changing or deleting links through the API; QR codes; the receipt and the photo.

## Capabilities

### New Capabilities

- `talk-links`: the links of the talk, served in display order to anyone.

### Modified Capabilities

None.

## Impact

- API: `GET /v1/talk-links` (schema `TalkLink`), already in the contract, which does not change.
- Code: new package `demo.banner.link`, new changeset file `002-talk-link.yaml`.
- No new dependency; the banner messages are not affected.
