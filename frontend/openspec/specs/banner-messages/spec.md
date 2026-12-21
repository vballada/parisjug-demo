# banner-messages Specification

## Purpose

Show information messages in a banner on top of every page, so that every user is informed without a new release.
Jira: APP-42.

## Requirements

### Requirement: Display the banner

The application SHALL display each active message in a banner on top of every page, coloured by severity, and SHALL let the user dismiss it.

#### Scenario: Banner shows the active messages

- **WHEN** a user opens the application
- **THEN** each active message is displayed in the banner
