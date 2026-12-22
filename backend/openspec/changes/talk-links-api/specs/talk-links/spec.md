# Spec Delta

## Purpose

Serve the useful links of the talk, so that the audience always gets the right ones from the application.

## ADDED Requirements

### Requirement: Read the talk links without authentication

The system SHALL expose the talk links on `GET /v1/talk-links` to anyone, without a token.

#### Scenario: Anyone lists the talk links

- **WHEN** a caller without a token lists the talk links
- **THEN** the API answers 200

### Requirement: Return the links in display order

The system SHALL return exactly the three links of the talk, each with its id, title and URL, in this order: the
OpenSpec documentation, the demo repository, the slides.

#### Scenario: Talk links are in display order

- **WHEN** anyone lists the talk links
- **THEN** the API returns, in this order, each with its id:
  "OpenSpec documentation" (`https://github.com/Fission-AI/OpenSpec`),
  "The demo repository" (`https://github.com/vballada/parisjug-demo`),
  "The slides" (`https://vballada.github.io/parisjug-slides/`)
