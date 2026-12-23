# Spec Delta

## Purpose

Serve the useful links of the talk, so that the page shown to the Paris JUG attendees always has the right ones.
Jira: APP-313.

## ADDED Requirements

### Requirement: List the talk links

The system SHALL expose the links of the talk on `GET /v1/talk-links`, in display order, each with its label and URL, without authentication. The links SHALL be available as soon as the application starts, with no manual step.

#### Scenario: Anyone lists the talk links

- **WHEN** anyone lists the talk links of a freshly started application, without authentication
- **THEN** the API answers 200 with exactly these links, in this order:
  1. OpenSpec documentation: `https://github.com/Fission-AI/OpenSpec`
  2. The demo repository: `https://github.com/vballada/parisjug-demo`
  3. The slides: `https://vballada.github.io/parisjug-slides/`
