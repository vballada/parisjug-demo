# talk-links Specification

## Purpose

Serve the useful links of the talk, each with a QR code of its URL, so that the talk page shows them
without a new front-end release. Jira: APP-74.

## Requirements

### Requirement: List the talk links

The system SHALL expose the talk links on `GET /v1/talk-links`, without authentication, as a JSON array
ordered by position ascending. Each link has an `id` (UUID), a `title`, a `url` and a `position` (integer
from 1). The links come from the startup data: OpenSpec documentation, the demo repository and the slides,
in this order, with the fixed ids of the contract's examples.

#### Scenario: Anyone lists the talk links

- **WHEN** a client without credentials gets `/v1/talk-links`
- **THEN** the API answers 200 with the three seeded links, in position order, each with its `id`, `title`, `url` and `position`

### Requirement: QR code of a talk link

The system SHALL serve on `GET /v1/talk-links/{id}/qr-code`, without authentication, an SVG image
(`Content-Type: image/svg+xml`) of a QR code that encodes exactly the link's `url`, and SHALL answer 404
when no link has that id.

#### Scenario: QR code encodes the link URL

- **WHEN** a client without credentials gets the QR code of each seeded link
- **THEN** each answer is 200 with `Content-Type: image/svg+xml`, and each QR code decodes to exactly its link's `url`

#### Scenario: QR code of an unknown link

- **WHEN** a client gets the QR code of an id that no link has
- **THEN** the API answers 404

### Requirement: QR code readable from a projected screen

The QR code SHALL have a quiet zone of at least 4 modules on every side and an error correction level of
M or higher.

#### Scenario: QR code reads from a projected screen

- **WHEN** a client gets the QR code of a seeded link
- **THEN** the QR code has a quiet zone of at least 4 modules on every side and an error correction level of M or higher
