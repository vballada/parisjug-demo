Jira: APP-217

# Proposal

## Why

The talk page must show the Paris JUG audience the right links, and today no API serves them. The front story of Epic APP-214 is built against this endpoint.

## What Changes

- New public endpoint `GET /v1/talk-links`, as defined in `../api/openapi.yaml` (the contract does not change here).
- The three links of the talk are delivered with the application as startup data: OpenSpec documentation, the demo repository, the slides.
- No write operation: the links change with a release.

## Capabilities

### New Capabilities

- `talk-links`: serves the useful links of the talk, in display order, to anyone.

### Modified Capabilities

None.

## Impact

- API: `GET /v1/talk-links` is added; the banner endpoints do not change.
- Database: a new `talk_link` table with three rows, through a new Liquibase changelog file.
- Code: a new package `demo.banner.link`. No new dependency, no security change (reads on `/v1/**` are already public).
