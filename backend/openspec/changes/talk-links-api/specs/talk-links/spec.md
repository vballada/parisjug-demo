# Spec Delta

## Purpose

Serve the useful links of the talk, so that the talk page always shows the audience the right ones.
Jira: APP-217.

## ADDED Requirements

### Requirement: Public read of the talk links

The system SHALL expose the talk links on `GET /v1/talk-links` without authentication.

#### Scenario: Anyone lists the talk links

- **WHEN** a caller without credentials requests `GET /v1/talk-links`
- **THEN** the API answers 200 with a JSON array of links

### Requirement: Links of the talk

The system SHALL return exactly the three links of the talk, lowest `position` first, each with its `label`, `url` and `position`.

#### Scenario: The three links of the talk are returned in order

- **WHEN** the talk links are requested
- **THEN** the API returns exactly these links, in this order:
  - position 1, "OpenSpec documentation", `https://github.com/Fission-AI/OpenSpec`
  - position 2, "The demo repository", `https://github.com/vballada/parisjug-demo`
  - position 3, "The slides", `https://vballada.github.io/parisjug-slides/`
