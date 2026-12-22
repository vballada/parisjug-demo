# talk-page Specification

## Purpose

Give the attendees of the talk one page with its links, ready to scan, and the proof that the page was shipped live.

## Requirements

### Requirement: List the talk links

The application SHALL have a "Talk links" page, opened from the sidebar, that shows every link of the talk in the order defined for the talk, with its label, its clickable URL and its QR code.

#### Scenario: Talk page lists the links

- **WHEN** the user clicks "Talk links" in the sidebar
- **THEN** the "Talk links" page opens
- **AND** every link is shown in order, with its label, its clickable URL and its QR code

### Requirement: QR codes can be scanned from a projected page

The page SHALL show each QR code on a white background, at least 240 pixels wide on a projected screen.

#### Scenario: QR codes are large on a white background

- **WHEN** the user opens the talk page on a projected screen
- **THEN** each QR code is at least 240 pixels wide and high
- **AND** its background is white

### Requirement: Show the photo

The page SHALL show the photo attached to the Epic when there is one.

#### Scenario: Talk page shows the photo

- **WHEN** the user opens the talk page and a photo is available
- **THEN** the photo is shown

### Requirement: Show the run receipt

The page SHALL show the run receipt when there is one, and SHALL leave out each line whose value is unknown.

#### Scenario: Talk page shows the run receipt

- **WHEN** the user opens the talk page and a receipt is available
- **THEN** the receipt shows the Jira keys, the start time, the live time, the commit, the pull requests, the tests passed, the tasks done and the diff size

### Requirement: Links do not depend on the photo or the receipt

The page SHALL still show the links when the photo or the receipt is missing, without an error or an empty block.

#### Scenario: Talk page without a photo or a receipt

- **WHEN** the user opens the talk page and neither the photo nor the receipt is available
- **THEN** the links are shown
- **AND** there is no photo block, no receipt block and no error message

### Requirement: Say when the links cannot be loaded

The page SHALL tell the user when the links cannot be loaded.

#### Scenario: Talk page says when the links cannot be loaded

- **WHEN** the user opens the talk page and the links cannot be loaded
- **THEN** a message says that the links cannot be loaded
