# Spec Delta

## Purpose

Give the attendees the links of the talk on their phone, and show them the photo and the result of the run that shipped the page.
Jira: APP-314.

## ADDED Requirements

### Requirement: Open the page from the sidebar

The sidebar SHALL have a "Links" entry that opens the page of the talk's links.

#### Scenario: The sidebar opens the links page

- **WHEN** a user clicks "Links" in the sidebar
- **THEN** the links page is displayed at `/links`

### Requirement: Display the links with their QR codes

The page SHALL display each link of the talk, in order, with its label, a way to open its URL and a QR code of that URL. When the links cannot be loaded, the page SHALL say so.

#### Scenario: Each link has its QR code

- **WHEN** a user opens the links page
- **THEN** each link of the talk shows its label and opens its URL
- **AND** each link has a QR code of its URL, large enough to be scanned from a distance

#### Scenario: The page says that the links cannot be loaded

- **WHEN** a user opens the links page while the links cannot be loaded
- **THEN** a message says that the links cannot be loaded

### Requirement: Display the photo

The page SHALL display the photo of the talk when there is one, and SHALL leave its block out otherwise.

#### Scenario: The photo is displayed

- **WHEN** a user opens the links page and a photo is available
- **THEN** the photo is displayed

### Requirement: Display the receipt

The page SHALL display, when there is a receipt, the time from the start of the Epic to production as its main figure, with the tests passed, the tasks done, the lines changed and the pull requests. A fact that the receipt does not have SHALL be left out; without a receipt, the whole block SHALL be left out.

#### Scenario: The receipt shows the time to production

- **WHEN** a user opens the links page and a receipt is available
- **THEN** the main figure is the time from the start of the Epic to production
- **AND** the tests passed, the tasks done, the lines changed and the pull requests are displayed

#### Scenario: A missing photo and receipt are left out

- **WHEN** a user opens the links page and there is neither a photo nor a receipt
- **THEN** the links are displayed without a photo block nor a receipt block
