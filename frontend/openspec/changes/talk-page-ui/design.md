## Context

The Epic's design (`openspec/changes/talk-page/design.md`) fixes the endpoint, the shapes of the run files and the QR codes drawn by the browser.

## Goals / Non-Goals

**Goals:** links always readable, codes that scan from the back of the room.

**Non-Goals:** producing the run files, editing the links.

## Decisions

- `qrcode` renders an SVG, shown in an `<img>` with a data URL: Angular's sanitizer stays on. Dark on white, 4-module quiet zone, at least 320 px wide.
- Each source has its own signal and its own error handling: one missing file never hides the rest.
- Jira's `+0100` offsets are normalised to `+01:00` before `Date` parses them (Safari).
- The end-to-end test decodes the displayed QR code with `jsqr` instead of comparing markup.

## Risks / Trade-offs

- `live.since` can be `starting` → the page says so and shows no duration.
