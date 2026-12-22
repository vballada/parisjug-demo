# Design

## Context

See `proposal.md` for the motivation. The contract and the main choices are in the Epic design
(`openspec/changes/talk-page/design.md`). Reads on `/v1/**` are already public (`AdminTokenInterceptor`).

## Goals / Non-Goals

**Goals:** follow the layers and conventions of `demo.banner.message`.

**Non-Goals:** caching the QR codes. There are three small ones.

## Decisions

- **Package `demo.banner.talk`**: controller, service, repository, entity, response record, and `QrCodeSvg`.
- **Data**: `002-talk-link.yaml`, with changesets `003-create-talk-link` and `004-seed-talk-link`. The numbers follow
  the ids already used in `001-banner-message.yaml`.
- **QR code on read**: `QrCodeSvg` encodes the URL with ZXing (level M, 4-module quiet zone) and writes the SVG from
  the matrix: a white background, then one black path. Storing it was rejected: it could drift from the URL.
- **`zxing:core` only**: `zxing:javase` would add image code we do not need, as the output is SVG.
- **The test decodes what the API returned**: it draws the returned SVG into pixels and reads it with the ZXing
  reader. Comparing with a second call to the encoder was rejected: it would prove nothing.

## Risks / Trade-offs

- [The test understands only the SVG shapes we write] → it fails on any other shape, it never skips one.
