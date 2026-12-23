# Spec Delta

## Purpose

Give the audience of the talk its links, readable from a seat, with the photo and the proof that the page was shipped live.

## ADDED Requirements

### Requirement: Show the links of the talk

The application SHALL have a page, opened from the sidebar, that shows each link of the talk in the order received, with its label opening its URL. When the links cannot be loaded, the page SHALL say so.

#### Scenario: The sidebar opens the links of the talk

- **WHEN** a user clicks "Links" in the sidebar
- **THEN** the links page opens and shows the label of each link in the order received, each opening its URL

#### Scenario: The page says when the links cannot be loaded

- **WHEN** a user opens the links page while the links are unavailable
- **THEN** a message says that the links cannot be loaded

### Requirement: Show a QR code for each link

The page SHALL show, for each link, a QR code that encodes exactly its URL, at least 300 pixels wide when the page is projected in 1920 × 1080.

#### Scenario: Each link has a QR code of its URL

- **WHEN** a user opens the links page on a projector
- **THEN** each link has a QR code that encodes exactly its URL, at least 300 pixels wide

### Requirement: Show the photo of the talk

The page SHALL show the photo attached to the Epic when there is one, and SHALL leave its block out otherwise.

#### Scenario: The photo of the talk is shown

- **WHEN** a user opens the links page and a photo was attached to the Epic
- **THEN** the photo is displayed

### Requirement: Show the run receipt

The page SHALL show, when there is a receipt, the time from the start of the Epic to the page being live as its main figure, then the facts of the run: tests passed, tasks done, pull requests, size of the change, commit and a link to the CI run. A missing fact SHALL be left out. Without a receipt, its block SHALL be left out.

#### Scenario: The receipt shows the time to live and the facts of the run

- **WHEN** a user opens the links page after a run that took 12 minutes and 4 seconds from the start of the Epic to the page being live
- **THEN** the main figure is "12 min 04 s", followed by the tests passed, the tasks done, the pull requests, the size of the change, the commit and a link to the CI run

#### Scenario: A missing fact is left out of the receipt

- **WHEN** a user opens the links page and the receipt has no start time, no front-end tests, no size of the change and no CI run
- **THEN** the receipt shows only the facts it has, without a main figure

#### Scenario: Without photo or receipt the links are still shown

- **WHEN** a user opens the links page and there is neither a photo nor a receipt
- **THEN** the links are shown, without a photo block or a receipt block
