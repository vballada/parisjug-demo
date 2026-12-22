# Design

## Context

See `proposal.md` for the motivation. The Epic design (`openspec/changes/talk-page/design.md`, repo root) gives the
endpoint and the shape of the CI files. The banner (`src/app/banner/`) is the pattern to follow.

## Goals / Non-Goals

**Goals:** a page that is readable when projected and on a phone, and that never breaks because of a missing file.

**Non-Goals:** live refresh; a design system.

## Decisions

- **One service, four independent reads.** Links, photo, receipt and live time each have their own signal and their
  own `catchError`. Rejected: one combined request state, where one missing file would hide the rest.
- **The links have three states**: loading, loaded, failed. Only the links have an error message.
- **A photo that cannot be displayed hides its block**, also when the image itself fails to load (`error` event).
- **The QR code is bound to an `<img>`** in a white box, 280 px wide, whatever the theme. It shrinks only when the
  screen is narrower.
- **Dates**: the Jira offset `+0100` becomes `+01:00` before parsing. A value that is not a date (`"starting"`)
  leaves its line out. Times are shown in the browser's time zone.
- **The live time belongs to the receipt block.** Without a receipt it is not shown.

## Risks / Trade-offs

- [The front is deployed before the back] → the page shows its "cannot be loaded" message.
