# Spec Delta

## Purpose

Give the audience of the talk one page with its useful links as QR codes, the photo taken during the talk and the receipt proving that the page was shipped live.

## ADDED Requirements

### Requirement: Open the talk page from the sidebar

The application SHALL offer a sidebar link that opens the talk page at `/links`.

#### Scenario: Sidebar opens the talk page

- **WHEN** a user on the home page clicks the "Talk" link of the sidebar
- **THEN** the talk page is displayed at `/links`

### Requirement: List the links of the talk

The talk page SHALL list the links of the talk in the order they are served, each with its label and a clickable link to its URL.

#### Scenario: Talk page lists the links in order

- **WHEN** a user opens the talk page
- **THEN** every link is listed in the order served
- **AND** each one shows its label and leads to its URL

### Requirement: Show a QR code for each link

The talk page SHALL show for each link a QR code that encodes exactly its URL, black on a white background with a quiet zone of at least 4 modules, large enough to be scanned from the back of the room when projected.

#### Scenario: Each QR code encodes exactly the URL of its link

- **WHEN** a user scans the QR code of each link
- **THEN** each scan gives exactly the URL of that link

#### Scenario: QR codes are large and high contrast when projected

- **WHEN** the talk page is projected on a 1920 by 1080 screen
- **THEN** each QR code is at least 400 pixels wide
- **AND** it is black on a white background with a quiet zone of at least 4 modules on every side

### Requirement: Report links that cannot be loaded

The talk page SHALL say so when the links cannot be loaded, and SHALL still display its other sections.

#### Scenario: Talk page says when the links cannot be loaded

- **WHEN** a user opens the talk page while the links cannot be loaded
- **THEN** a message says that the links cannot be loaded
- **AND** the photo and the run receipt are still displayed

### Requirement: Show the photo

The talk page SHALL display the photo of the talk when there is one, and SHALL leave it out without a broken image or an error when there is none.

#### Scenario: Talk page shows the photo

- **WHEN** a user opens the talk page and a photo is available
- **THEN** the photo is displayed

#### Scenario: Talk page without a photo

- **WHEN** a user opens the talk page and there is no photo
- **THEN** the links and the run receipt are displayed
- **AND** there is no image and no error message

### Requirement: Show the run receipt

The talk page SHALL display the run receipt: the Epic and story keys, when the work started, when the version went live, the back and front test results, the pull requests, the commit and a link to the CI run. A missing receipt SHALL be left out without an error.

#### Scenario: Talk page shows the run receipt

- **WHEN** a user opens the talk page and the run receipt is available
- **THEN** the receipt shows the Epic key, the story keys, when the work started and when the version went live
- **AND** it shows the passed and total tests of the back and of the front, the pull requests and the commit
- **AND** it has a link to the CI run

#### Scenario: Talk page without a run receipt

- **WHEN** a user opens the talk page and there is no run receipt
- **THEN** the links and the photo are displayed
- **AND** there is no receipt and no error message
