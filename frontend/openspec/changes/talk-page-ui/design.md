# Design

## Context

See proposal.md for the motivation and `../openspec/changes/talk-page/design.md` for the Epic decisions. Four sources feed the page: the API, two files written by the CI and `/actuator/info`. Any of them can be missing.

## Goals / Non-Goals

**Goals:** four independent sources; QR codes readable on a projector; no invalid date on screen.

**Non-Goals:** refresh without reloading the page; cache.

## Decisions

- **One component `Links` and one `TalkPageService`** in `src/app/links/`, copied from the banner pattern: one `toSignal` per source, each with its own `catchError`. A `forkJoin` would let one failure hide the others.
- **QR codes with the `qrcode` library**, in a small `QrCode` component that draws the module matrix as one SVG path: sharp at any size, no `innerHTML`, so no sanitisation bypass. An external QR service is excluded by the Epic; a PNG data URL would blur when scaled. Quiet zone of 4 modules, as the QR standard asks.
- **The page is lazy loaded** (`loadComponent`), so the library stays out of the initial bundle and its budget.
- **Dates** go through one `parseInstant` function: it adds the missing colon to the Jira offset (`+0100`) and returns `null` for anything that is not a date (`"starting"`, absent). The page shows "not available" for `null`. Times are displayed in the time zone of the browser.
- **The end-to-end test decodes the QR codes** with `jsqr` (dev dependency). Comparing with the output of the same library would only prove that it was called.

## Risks / Trade-offs

- [`qrcode` is CommonJS and makes `ng build` warn] → declare it in `allowedCommonJsDependencies`.
- [The image named by `selfie.json` is missing] → the photo is removed on the image's error event.
