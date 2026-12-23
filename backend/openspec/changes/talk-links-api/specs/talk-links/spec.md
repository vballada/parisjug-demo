# Spec Delta

## Purpose

Serve the links of the talk to anyone, in display order, so that the talk page always shows the right ones.
Jira: APP-293.

## ADDED Requirements

### Requirement: Read the talk links

The system SHALL expose the talk links on `GET /v1/talk-links` without authentication, each with an id, a label and a URL.

#### Scenario: Anyone lists the talk links

- **WHEN** anyone lists the talk links without authentication
- **THEN** the API answers 200
- **AND** every talk link has an id, a label and a URL

### Requirement: Links of the talk available at startup

The system SHALL serve exactly the links of the talk, in display order, as soon as the application starts, with no manual step.

#### Scenario: The talk links are served in display order from startup

- **WHEN** the application has just started and anyone lists the talk links
- **THEN** the API returns exactly, in this order: "OpenSpec documentation" (https://github.com/Fission-AI/OpenSpec), "The demo repository" (https://github.com/vballada/parisjug-demo), "The slides" (https://vballada.github.io/parisjug-slides/)
