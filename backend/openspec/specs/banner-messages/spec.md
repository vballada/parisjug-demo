# banner-messages Specification

## Purpose

Serve the information messages shown in the banner, so that admins can inform every user without a new release.
Jira: APP-42.

## Requirements

### Requirement: List active messages

The system SHALL expose the active banner messages on `GET /v1/banner-messages`, oldest first, without authentication.
A message is active when its start date is past and it has no end date or its end date is in the future.

#### Scenario: Expired message is hidden

- **WHEN** two messages are active and one is expired
- **THEN** the API returns the two active messages only

### Requirement: Manage messages

The system SHALL let an admin create, update and delete banner messages, and SHALL refuse these writes to anyone else.

#### Scenario: Admin creates a message

- **WHEN** an admin posts a valid message
- **THEN** the message is created (201) and appears in the active messages

#### Scenario: Non-admin is rejected

- **WHEN** a non-admin posts a message
- **THEN** the API answers 403 and the message is not created
