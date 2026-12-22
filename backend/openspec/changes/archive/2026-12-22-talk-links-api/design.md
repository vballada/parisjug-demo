# Design

## Context

The Epic's design (`openspec/changes/talk-page/design.md`, repo root) fixed the contract and the data; this
document only covers how the back end implements them. The existing chain to mirror is
`demo.banner.message` (controller → service → repository, a `NotFoundException` turned into 404 by an
`@ExceptionHandler` in the controller, a response record with a static `from()`). Hibernate runs with
`ddl-auto: validate`, so the entity must match the Liquibase schema exactly. `AdminTokenInterceptor` lets
every GET through; `WebConfig` sends no `index.html` fallback for `v1/…` paths.

## Goals / Non-Goals

**Goals:** the two read endpoints of the contract, the seed data, a QR code rendered on the server.

**Non-Goals:** write endpoints, caching headers, any QR customisation (size, colours) through the API.

## Decisions

- **Package `demo.banner.talk`**: `TalkLink` (entity), `TalkLinkRepository` (`findAllByOrderByPositionAsc`),
  `TalkLinkService` (list, find-or-throw, QR code), `QrCodeRenderer` (URL → SVG string),
  `TalkLinkController`, `TalkLinkResponse` (record `id, title, url, position`), `TalkLinkNotFoundException`.
  Same shape as the banner chain, so the demo reads the same on both features.
- **Changeset file `002-talk-link.yaml`**, included after `001-banner-message.yaml`: one changeset
  creating `talk_link` (`id uuid` PK, `title varchar(100)`, `url varchar(500)`, `position int` not null
  and unique), one changeset inserting the three rows with the contract's UUIDs. Changeset ids are
  prefixed `talk-link-` so they never collide with the ids of the 001 file. Column types are the ones 001
  already proves on H2 and Postgres.
- **QR encoding with ZXing core** (`com.google.zxing:core`, pinned): `QRCodeWriter.encode` with
  `ERROR_CORRECTION = M`, `MARGIN = 4`, `CHARACTER_SET = UTF-8`, width and height 0 so the matrix is one
  cell per module (quiet zone included). Alternative considered: a front-end QR library (rejected by the
  Epic: the front only sets `<img src>`).
- **SVG rendering by hand**: `viewBox="0 0 N N"` (N = modules + quiet zone), a white `<rect>` background,
  then one black `<rect>` per horizontal run of dark modules, `shape-rendering="crispEdges"`. Rects rather
  than a single path keep the output plain SVG that the test can read back with a DOM parser. No size
  attributes: the page scales it.
- **Content type**: `@GetMapping(produces = "image/svg+xml")` returning a `String`; the 404 is raised
  before any rendering.
- **Acceptance test decoding**: the Cucumber steps parse the SVG (DOM), rebuild the module grid from the
  rects and the viewBox, rasterise it into an `RGBLuminanceSource` (ZXing core, already on the classpath)
  and decode it with `QRCodeReader`. The decoded text and the `ERROR_CORRECTION_LEVEL` metadata give the
  URL and the level; the quiet zone is measured as the light border around the dark modules, in modules
  (module size read from the 7-module finder pattern). No extra test dependency.

## Risks / Trade-offs

- [`position` may be a reserved word on H2] → `./mvnw verify` runs Liquibase and Hibernate validation on
  H2; if it fails, rename the column only to `sort_order` (`@Column(name = "sort_order")`), the API field
  stays `position`.
- [The test reads the SVG with the same assumptions as the renderer] → it decodes with ZXing's reader,
  which knows nothing of the renderer; a wrong grid would not decode.
- [New dependency] → ZXing core has no transitive dependencies; version pinned in `pom.xml`, resolved
  through the Google mirror of `backend/.mvn/settings.xml`.
