# Design

## Context

See proposal.md for the motivation and `../openspec/changes/talk-page/design.md` (Epic) for the contract decisions. The `demo.banner.message` package gives the layers to follow. Hibernate runs with `ddl-auto: validate`, so the entity must match the table. The database is H2 locally and in the CI, possibly Postgres in production.

## Goals / Non-Goals

**Goals:** the contract's `TalkLink`, served through the usual controller, service and repository layers.

**Non-Goals:** an admin API for the links; a change to the contract or to the access rules.

## Decisions

- **Package `demo.banner.link`**, next to `demo.banner.message`: the two features share nothing.
- **Table `talk_link`**: `id` uuid (primary key), `label` varchar(100), `url` varchar(500), `position` int, all not null, `position` unique. Portable types only. The id follows `banner_message` and stays out of the response, as the contract has none. Alternative rejected: `position` as the key, which would make reordering links a key change.
- **Changelog `002-talk-link.yaml`**, included after `001`, with changesets `003-create-talk-link` and `004-seed-talk-link`: ids `001-` and `002-` are taken inside `001-banner-message.yaml`, which is not edited.
- **Order by query** (`findAllByOrderByPositionAsc`), not by insertion order, which no database guarantees.
- **Response record** `TalkLinkResponse(label, url, position)`, so the entity never leaks into the API.

## Risks / Trade-offs

- [A link changes after the deploy] → a new changeset and a release; accepted, the links are release data.
