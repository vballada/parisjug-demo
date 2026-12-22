Jira: APP-174

# Proposal

## Why

The talk page needs the useful links of the talk, so that attendees can open them. Nothing serves them today.

## What Changes

- New public endpoint `GET /v1/talk-links`, as described in `api/openapi.yaml`: label, URL and position of each link.
- The links are stored in the database; the three links of the talk are inserted at startup.
- No write operation: the links are not managed through the API.

## Capabilities

### New Capabilities

- `talk-links`: serve the useful links of the talk, sorted by position.

### Modified Capabilities

None.

## Impact

- New package `demo.banner.talklink` and new table `talk_link` (Liquibase changeset `002-talk-link.yaml`).
- No change to the contract, the banner messages, the security configuration or the dependencies.
