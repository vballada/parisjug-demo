Jira: APP-252

# Proposal

## Why

The Talk page (Epic APP-249) shows the useful links of the talk. Served by the API, they are always the right ones.

## What Changes

- New public endpoint `GET /v1/talk-links`, as in `api/openapi.yaml`.
- The three links of the talk are part of the startup data.
- No write operation: the links are fixed for the talk.

## Capabilities

### New Capabilities

- `talk-links`: serve the useful links of the talk, in display order.

### Modified Capabilities

None.

## Impact

- New package `demo.banner.link`, new table `talk_link` (Liquibase), new Cucumber feature.
- No change to the contract, the security rules or the banner messages.
