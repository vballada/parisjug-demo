# talk-links Specification

## Purpose

Serve the useful links of the talk, so that the talk page can show them to the attendees.
Jira: APP-174.

## Requirements

### Requirement: Serve the links of the talk

The system SHALL expose the talk links on `GET /v1/talk-links` without authentication, each with its label, its absolute
URL and its position. After a fresh start, the list SHALL contain exactly the three links of the talk.

#### Scenario: Fresh start serves the three links of the talk

- **WHEN** anyone lists the talk links after a fresh start, without authentication
- **THEN** the API answers 200 with exactly these links:
  1. OpenSpec documentation: https://github.com/Fission-AI/OpenSpec
  2. The demo repository: https://github.com/vballada/parisjug-demo
  3. The slides: https://vballada.github.io/parisjug-slides/

### Requirement: Sort the links by position

The system SHALL return the talk links by ascending position, whatever the order they were stored in.

#### Scenario: Talk links are sorted by position

- **WHEN** links are stored in the order of positions 3, 1, 2 and anyone lists the talk links
- **THEN** the API returns them in the order of positions 1, 2, 3
