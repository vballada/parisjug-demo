## ADDED Requirements

### Requirement: List the talk links

The system SHALL expose the links of the talk on `GET /v1/talk-links`, lowest position first, without authentication.
Each link has a label, a URL and a unique position starting at 1.

#### Scenario: Anyone lists the talk links

- **WHEN** anyone lists the talk links without a token
- **THEN** the API answers 200 with exactly these links, in this order:
  1. "OpenSpec documentation", `https://github.com/Fission-AI/OpenSpec`, position 1
  2. "The demo repository", `https://github.com/vballada/parisjug-demo`, position 2
  3. "The slides", `https://vballada.github.io/parisjug-slides/`, position 3
