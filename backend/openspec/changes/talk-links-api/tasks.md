# Tasks

## 1. Data

- [ ] 1.1 Add `002-talk-link.yaml` (table `talk_link` and its three rows) and include it in the master file; verify the
  application context starts
- [ ] 1.2 Add the `TalkLink` entity and `TalkLinkRepository` (ordered by `display_order`); verify the JPA schema
  validation passes at startup

## 2. API

- [ ] 2.1 Add `com.google.zxing:core` and `QrCodeSvg` (URL to SVG data URI); verify with the scenario "Each QR code
  opens its link"
- [ ] 2.2 Add `TalkLinkService`, `TalkLinkResponse` and `TalkLinkController` (`GET /v1/talk-links`), as in
  `api/openapi.yaml`; verify with the scenario "Anyone lists the talk links"
- [ ] 2.3 Add `talk-links.feature` and `TalkLinkSteps`, one Cucumber scenario per spec scenario, tagged with the keys of
  `jira-tests.md`; verify both scenarios run and pass

## 3. Integration

- [ ] 3.1 Run `./mvnw -B verify`; verify the build is green, banner scenarios included
