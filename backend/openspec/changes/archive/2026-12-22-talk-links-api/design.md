# Design

## Context

The banner messages already give the pattern: Liquibase, entity, repository, service, controller, response record.
Reads on `/v1/**` are already public. The contract decisions are in the Epic's change (`openspec/changes/talk-page/`).

## Goals / Non-Goals

**Goals:** follow the existing pattern; the same SQL on H2 (local) and Postgres (production).

**Non-Goals:** write operations, pagination, cache.

## Decisions

- **Sibling package `demo.banner.talklink`**: the links share nothing with the messages.
- **Column `display_order` for `position`**: `POSITION` is an SQL function name; another column name avoids quoting it.
- **Unique constraint on `display_order`**: the contract says the position is unique, the database guarantees it.
- **UUID primary key, not exposed**: same as `banner_message`; the contract has no id.
- **Sorted by the repository query**, not in memory.

## Risks / Trade-offs

- [The Cucumber scenarios share one database: the sorting scenario replaces the startup links] → it restores them when it ends,
  so the scenarios pass in any order.
