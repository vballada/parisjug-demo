# Design

## Context

See proposal.md for the motivation and `../../../../openspec/changes/talk-page/design.md` for the Epic's decisions. The page reads four sources; two of them are CI files that do not exist on a local run, and the links endpoint is delivered by the back story. `src/app/banner/` is the pattern to follow: service, `toSignal`, `catchError`.

## Goals / Non-Goals

**Goals:** four sources that fail independently; QR codes that scan from a projector; one layout from phone to projector.

**Non-Goals:** showing the receipt fields the story does not ask for (`tasks`, `diff`); refreshing the page by polling.

## Decisions

- **One signal per source, each with its own `catchError`.** A joined request would let one missing file hide the page. The links keep a distinct failed state, because it is the only failure the page reports; the others become `null` and their part is not rendered.
- **QR code as SVG rectangles built from the module matrix.** `qrcode-generator` gives the matrix; an `app-qr-code` component draws a white rectangle and one black rectangle per horizontal run of dark modules, with 4 modules of margin in the `viewBox`. No `innerHTML`, no external service. Its colours are fixed, independent of the dark theme. Alternatives rejected: a single SVG path, whose edges Chrome renders in grey; the library's own SVG string, which needs the sanitizer bypassed.
- **Dates are normalised before parsing.** Jira writes `+0100`, which is not the ISO form every browser accepts: a colon is inserted. Times are shown in the Europe/Paris time zone, the one of the talk, whatever the device.
- **Pull request and commit links come from `runUrl`.** The receipt has bare numbers; the repository prefix of `runUrl` turns them into links. Without a `runUrl` they stay plain text.
- **The live time belongs to the receipt section.** Without a receipt the section is left out; `starting` or a missing live time only removes that line.
- **An image that fails to load is removed** (`error` event), so a photo named but absent never shows as broken.
- **The end-to-end test decodes a screenshot of each QR code** with `jsqr` and `pngjs`: it proves what a phone reads, not what the code intended to draw.

## Risks / Trade-offs

- [A long URL makes a denser code] → error correction level M and a large size; the talk's URLs are short.
- [The front is deployed before the back] → the page says the links cannot be loaded; merge order Epic → back → front.
