# Design

## Context

Contract and data decisions: `openspec/changes/talk-page/design.md` at the repo root. Same layers as `demo.banner.message`.

## Goals / Non-Goals

**Goals:** a read-only chain from table to endpoint.

**Non-Goals:** writes, pagination, exposing the order column.

## Decisions

- The order column is named `display_order`, not `position` as in the Epic design: `POSITION` is a keyword in SQL
  databases, Postgres included. It is internal, so the contract is unaffected.
- The seeded ids are those of the contract example, so the front end stubs and the real API agree.
- `AdminTokenInterceptor` already lets reads through: no security change.

## Risks / Trade-offs

- [Changing a link needs a release] → accepted: the links are fixed for the talk.
