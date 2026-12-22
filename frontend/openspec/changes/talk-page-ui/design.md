# Design

## Context

The contract and the shapes of the CI files are decided in the Epic design (`openspec/changes/talk-page/design.md`). The banner (`src/app/banner/`) is the pattern to follow.

## Goals / Non-Goals

**Goals:** a page readable when projected; four independent reads.

**Non-Goals:** producing the photo or the receipt; editing the links.

## Decisions

- **One component, one service** in `src/app/links/`. Each read is its own `toSignal` with its own `catchError`, so a failure touches one block only.
- **QR as one SVG `<path>`** built from the modules of `qrcode-generator`, bound with `[attr.d]`: no `innerHTML`, no sanitizer bypass. White background and a 4-module quiet zone, whatever the theme. The `aria-label` carries the encoded URL.
- **The QR content is proved by a unit test** that rasterizes the modules and decodes them with `jsqr` (dev only).
- **Dates**: Jira writes `+0100` without a colon; it is normalized to `+01:00` before parsing. An invalid or absent date, or `starting`, is "unknown".
- **Photo**: hidden when `selfie.json` is missing or when its image fails to load.

## Risks / Trade-offs

- The live time changes at each restart of the app, so the time between grows → accepted in the Epic design.
