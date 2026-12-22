Jira: APP-269

## Why

The talk page needs the links of the talk from one place, so that the audience always gets the right ones.

## What Changes

- New public endpoint `GET /v1/talk-links`, as written in `api/openapi.yaml`.
- The three links are stored in the database and loaded at startup.
- No write operation on the links.

## Capabilities

### New Capabilities

- `talk-links`: serves the links of the talk, in display order.

### Modified Capabilities

None.

## Impact

- `backend/`: a new Liquibase changeset file and a new package `demo.banner.link`.
- No change to the contract, the banner API or the security rules.
