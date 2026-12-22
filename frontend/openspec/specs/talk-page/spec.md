# talk-page Specification

## Purpose

Give the attendees of the talk its links as QR codes, the photo of the room and the receipt that proves the page was shipped live.

## Requirements

### Requirement: Open the talk page

The application SHALL offer a "Links" entry in the sidebar that opens the talk page at `/links`.

#### Scenario: The sidebar opens the talk page

- **WHEN** a user clicks "Links" in the sidebar
- **THEN** the talk page is displayed at `/links`

### Requirement: Display the links of the talk

The talk page SHALL display every link of the talk in the order it is given, with its label and its clickable URL.

#### Scenario: The links are listed in order

- **WHEN** a user opens the talk page
- **THEN** each link is displayed in the given order, with its label
- **AND** its URL is displayed and opens the link

### Requirement: Display a QR code for each link

The talk page SHALL display for each link a QR code that encodes exactly its URL, dark on a white background with a quiet zone, at least 240 px wide on a desktop screen.

#### Scenario: Each QR code encodes the URL of its link

- **WHEN** an attendee scans the QR code of a link
- **THEN** the scanned text is exactly the URL of this link

#### Scenario: The QR codes are readable when projected

- **WHEN** a user opens the talk page on a desktop screen
- **THEN** each QR code is at least 240 px wide
- **AND** it is dark on white, surrounded by a white quiet zone

### Requirement: Display the photo

The talk page SHALL display the photo of the talk when it exists, and SHALL display neither a photo nor a broken image otherwise.

#### Scenario: The photo is displayed

- **WHEN** a user opens the talk page and a photo was taken
- **THEN** the photo is displayed

#### Scenario: No photo was taken

- **WHEN** a user opens the talk page and no photo was taken
- **THEN** the page displays no image in place of the photo
- **AND** the links are displayed

### Requirement: Display the run receipt

The talk page SHALL display the receipt of the run that shipped it, and SHALL say so when the receipt or one of its values is not available.

#### Scenario: The receipt shows how the page was shipped

- **WHEN** a user opens the talk page and the receipt exists
- **THEN** the receipt displays the Epic key, the start time, the live time and the time from start to live
- **AND** it displays the commit, the tests passed out of the total for the back and the front, and the OpenSpec tasks done out of the total
- **AND** it links to the CI run

#### Scenario: The live time is not known yet

- **WHEN** a user opens the talk page while the live time is not known
- **THEN** the receipt displays the live time and the time from start to live as not available
- **AND** its other values are displayed

#### Scenario: The receipt is not available yet

- **WHEN** a user opens the talk page and there is no receipt
- **THEN** the page says that the receipt is not available yet
- **AND** the links are displayed

### Requirement: Report links that cannot be loaded

The talk page SHALL say that the links cannot be loaded when that happens, and SHALL still display the photo and the receipt.

#### Scenario: The links cannot be loaded

- **WHEN** a user opens the talk page and the links cannot be loaded
- **THEN** the page says that the links cannot be loaded
- **AND** the photo and the receipt are displayed
