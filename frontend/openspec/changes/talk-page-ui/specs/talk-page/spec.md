## ADDED Requirements

### Requirement: Open the links of the talk

The application SHALL offer a talk page, opened from the sidebar, that shows each link of the talk in the given order, clickable, with a QR code of its exact address large enough to be scanned from the back of the room when projected.

#### Scenario: Sidebar opens the links with their QR codes

- **WHEN** a user clicks the Links entry of the sidebar
- **THEN** the talk page shows each link in order, clickable
- **AND** each link has a large QR code that reads as its exact address

### Requirement: Show the photo of the talk

The talk page SHALL show the photo attached to the Epic when there is one.

#### Scenario: Talk page shows the photo

- **WHEN** a user opens the talk page and a photo was taken
- **THEN** the photo is displayed

### Requirement: Show the run receipt

The talk page SHALL show the run receipt when there is one: Epic and Jira keys, start time, live time and the duration between them, tests, tasks, lines changed, commit and a link to the CI run.

#### Scenario: Talk page shows the run receipt

- **WHEN** a user opens the talk page of a delivered version
- **THEN** the receipt shows the Epic and Jira keys, the start time, the live time and the duration between them
- **AND** it shows the tests, the tasks, the lines changed, the commit and a link to the CI run

### Requirement: Work without a photo or a receipt

The talk page SHALL still show the links, with no broken image and no empty receipt, when the photo or the receipt is missing.

#### Scenario: Talk page without photo or receipt still shows the links

- **WHEN** a user opens the talk page and there is neither a photo nor a receipt
- **THEN** the links and their QR codes are displayed
- **AND** no photo, no broken image and no receipt is displayed
