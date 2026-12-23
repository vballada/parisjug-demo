# Design

## Context

See `proposal.md` for the motivation. The contract and the data decisions come from the Epic (`openspec/changes/talk-page/design.md`). The database is H2 locally and can be Postgres in production; JPA only validates the schema.

## Goals / Non-Goals

**Goals:** the same layers as the banner messages, in their own package.

**Non-Goals:** any write operation on the links.

## Decisions

- **Package `demo.banner.link`**, separate from `demo.banner.message`: the two features share nothing.
- **Order from an internal `position` column** (unique), never returned: the array order is the contract. Sorting on the label or the id would tie the order to unrelated data.
- **Startup data in a changeset**, with the ids of the contract example, so that ids are stable across restarts and match the front end's stubs.
- **No security change**: the admin token check already lets every GET through.

## Risks / Trade-offs

- [`position` is a keyword in some databases] → it is not reserved in H2 or Postgres; the tests start the application on H2.
- [Changing a link needs a new changeset and a deploy] → accepted, the links are fixed for the talk.
