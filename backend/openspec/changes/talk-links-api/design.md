# Design

## Context

See proposal.md for the motivation and `openspec/changes/talk-page/design.md` (Epic) for the contract decisions. The banner messages (`demo.banner.message`) give the conventions. Reads on `/v1/**` are already public.

## Goals / Non-Goals

**Goals:** the smallest read-only slice, controller → service → repository, on data from Liquibase.

**Non-Goals:** any write, any admin screen.

## Decisions

- **Column `display_order`**, not `position` as sketched in the Epic design: `POSITION` is an SQL function name, and the database may be Postgres in production. The name is internal: the response does not carry it.
- **Unique constraint on `display_order`**: two links can never have an undefined relative order.
- **`TalkLinkResponse` record with `label` and `url` only**, as in the contract: neither the id nor the order leaves the API.

## Risks / Trade-offs

- Changing a link needs a new changeset and a deploy → accepted, the Epic asks for no write.
