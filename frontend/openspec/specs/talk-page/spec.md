# talk-page Specification

## Purpose

Give the talk's attendees one page with the talk's links and their QR codes, the photo of the room and the
receipt of the run that shipped the page live.

## Requirements

### Requirement: Talk page in the navigation

The application SHALL show a "Links" entry in the sidebar that opens the talk page at `/links`.

#### Scenario: Sidebar opens the talk page

- **WHEN** a user clicks "Links" in the sidebar
- **THEN** the talk page opens at `/links`

### Requirement: Talk links

The talk page SHALL show one card per talk link, in the order the talk links are published, each with its
title and its URL as a link that opens that URL.

#### Scenario: Talk page lists the links in order

- **WHEN** a user opens the talk page
- **THEN** each talk link is shown with its title, in the published order
- **AND** each card's URL is a link to that URL

### Requirement: QR codes

Each talk link card SHALL show the QR code image of its URL, large enough to be read from the back of the
room when projected.

#### Scenario: Each link shows its QR code

- **WHEN** a user opens the talk page
- **THEN** each talk link card shows its QR code image

### Requirement: Photo of the room

The talk page SHALL show the photo of the room with when it was taken when one is published, and SHALL
show no photo and no error when none is.

#### Scenario: Photo shown when published

- **WHEN** a user opens the talk page and a photo of the room is published
- **THEN** the page shows that photo and when it was taken

#### Scenario: No photo when none is published

- **WHEN** a user opens the talk page and no photo of the room is published
- **THEN** the page shows no photo and no error
- **AND** the talk links are still shown

### Requirement: Run receipt

The talk page SHALL show the run receipt when one is published: Epic, Jira keys, commit, pull requests,
back and front test counts, tasks done, diff size, a link to the CI run, when the work started and when
it was built. When none is published, it SHALL say that no receipt is available yet.

#### Scenario: Receipt shown when published

- **WHEN** a user opens the talk page and a run receipt is published
- **THEN** the page shows the Epic, the Jira keys, the commit, the pull requests, the back and front test counts, the tasks done, the diff size, a link to the CI run, when the work started and when it was built

#### Scenario: No receipt yet

- **WHEN** a user opens the talk page and no run receipt is published
- **THEN** the page says that no receipt is available yet
- **AND** the talk links are still shown

### Requirement: Live since

The talk page SHALL show since when the running version is live, when the application gives that time.

#### Scenario: Live-since time shown

- **WHEN** a user opens the talk page and the application gives the time it went live
- **THEN** the page shows that live-since time
