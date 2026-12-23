Jira: APP-313

# Proposal

## Why

The talk page of Epic APP-310 shows the useful links of the talk. Served by the application, they are always the right ones and live in one place.

## What Changes

- New public endpoint `GET /v1/talk-links`, as described in `api/openapi.yaml`: the links of the talk, in display order.
- The three links are startup data: they are there as soon as the application starts.
- No endpoint to create, change or delete links.

## Capabilities

### New Capabilities

- `talk-links`: serves the useful links of the talk, in display order.

### Modified Capabilities

None.

## Impact

- New package `demo.banner.link` and new Liquibase changeset file `002-talk-link.yaml`.
- No contract change, no new dependency, no change to the banner messages.
