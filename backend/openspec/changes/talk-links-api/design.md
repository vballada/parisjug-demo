## Context

The contract and the Epic design (`openspec/changes/talk-page/design.md`) fix the endpoint. The code follows the pattern of `demo.banner.message`.

## Goals / Non-Goals

**Goals:** serve the three links, sorted, without a token.

**Non-Goals:** writing links through the API.

## Decisions

- Column `display_order`, returned as `position`: `position` is a keyword in some databases.
- `display_order` is the primary key: the position is unique and no link is addressed on its own, so a separate id would serve nothing.
- The database sorts (`findAllByOrderByPositionAsc`).
- `GET` on `/v1/**` is already public: no security change.

## Risks / Trade-offs

- Changing a link needs a new changeset and a deploy → accepted, the links are fixed for the talk.
