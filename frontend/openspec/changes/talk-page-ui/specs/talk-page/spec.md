# Spec Delta

## Purpose

Give the audience the links of the talk with their QR codes, the photo and the run receipt that proves the page was shipped live.

## ADDED Requirements

### Requirement: Open the links page

The application SHALL offer a "Links" entry in the sidebar that opens the page `/links`.

#### Scenario: The sidebar opens the links page

- **WHEN** a user clicks "Links" in the sidebar
- **THEN** the page `/links` opens with the heading "Links"

### Requirement: Show the links with their QR codes

The page SHALL show each link, in the order received, with its title, its clickable URL and a large QR code of exactly that URL, dark on a white background. When the links cannot be loaded, the page SHALL say so and still show the photo and the receipt.

#### Scenario: Each link shows its title, URL and QR code

- **WHEN** a user opens the links page
- **THEN** each link shows its title, its clickable URL and a large QR code of that URL, dark on white

#### Scenario: Links that cannot be loaded are announced

- **WHEN** a user opens the links page and the links cannot be loaded
- **THEN** the page says that the links cannot be loaded
- **AND** the photo and the receipt are still shown

### Requirement: Show the photo and the run receipt

The page SHALL show the photo when there is one, and a receipt with the start time, the live time, the time between them, the back and front tests passed, the tasks done, the lines changed and the commit. A missing photo or receipt SHALL leave the rest of the page visible, and a missing receipt value SHALL be shown as "unknown".

#### Scenario: The photo and the receipt are shown

- **WHEN** a user opens the links page after a deployment that produced a photo and a receipt
- **THEN** the photo is shown
- **AND** the receipt shows the start time, the live time, the time between them, the back and front tests passed, the tasks done, the lines changed and the commit

#### Scenario: A missing photo and receipt leave the links visible

- **WHEN** a user opens the links page and there is neither a photo nor a receipt
- **THEN** the links are shown
- **AND** no photo is shown and the page says that there is no receipt yet

#### Scenario: Missing receipt values are shown as unknown

- **WHEN** a user opens the links page and the receipt has no start time, no tests and no lines changed, while the application is still starting
- **THEN** these values, the live time and the time between are shown as "unknown"
- **AND** the tasks done and the commit are still shown
