# Design

## Context

See `proposal.md` for the motivation. The shapes of the CI files and what can be null are in the Epic design (`openspec/changes/talk-page/design.md`). Locally and in the CI tests `/run/*.json` answers 404.

## Goals / Non-Goals

**Goals:** a page that holds when any source but the links is missing.

**Non-Goals:** refreshing the page while it is open; colours or components outside `DESIGN.md`.

## Decisions

- **One observable per source, each with its own `catchError`**: a source that fails hides its block only. The receipt waits for `/actuator/info`, so the main figure does not change under the eyes of the reader.
- **Main figure** = `live.since` − `startedAt`; `builtAt` replaces an unusable `live.since` (for example `starting`). No usable start, or a negative time → no figure. `startedAt` has an offset with no colon: it is normalised before parsing.
- **Facts are computed outside the component**, in pure functions: a list of label / value rows where a null source gives no row. Back and front tests are two rows, so that a missing side is not hidden in a sum.
- **QR codes with `uqr`** as an SVG data URL in `<img class="qr">`, with the standard quiet zone of 4 modules. An online QR service would add an outside call during the talk.
- **The QR test** compares the image with the one `uqr` makes for the expected URL: exact, and with no decoder to install.

## Risks / Trade-offs

- [The QR test trusts `uqr` to encode correctly] → any other content gives another image, so a wrong URL fails the test.
- [The image named by `selfie.json` does not load] → the photo block is removed.
