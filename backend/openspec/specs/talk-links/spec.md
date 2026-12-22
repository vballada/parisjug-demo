# talk-links Specification

## Purpose

Serve the links of the talk, each with its QR code, so that attendees can open them from their phone.
Jira: APP-131.

## Requirements

### Requirement: List the talk links

The system SHALL return every talk link, with its label and URL, in display order on `GET /v1/talk-links`, without
authentication. At startup, the talk links SHALL be the OpenSpec documentation, the demo repository and the slides.

#### Scenario: Anyone lists the talk links

- **WHEN** anyone lists the talk links without authentication
- **THEN** the API answers 200 with exactly these links, in this order:
  "OpenSpec documentation" (`https://github.com/Fission-AI/OpenSpec`),
  "The demo repository" (`https://github.com/vballada/parisjug-demo`),
  "The slides" (`https://vballada.github.io/parisjug-slides/`)

### Requirement: QR code of each link

The system SHALL give each talk link a QR code of its URL, as an SVG image in a base64 data URI
(`data:image/svg+xml;base64,...`).

#### Scenario: Each QR code opens its link

- **WHEN** anyone lists the talk links
- **THEN** the QR code of each link is an SVG data URI that decodes to exactly the URL of that link
