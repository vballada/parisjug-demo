# Tasks

## 1. Data

- [x] 1.1 Add changeset file `002-talk-link.yaml` (ids from 003: table `talk_link`, three links), include it in the master; verify the app context starts
- [x] 1.2 Add the `TalkLink` entity and `TalkLinkRepository` (sorted by display order); verify Hibernate schema validation passes

## 2. API

- [x] 2.1 Add `TalkLinkService` (read-only); verify through the acceptance tests of 2.3
- [x] 2.2 Add `TalkLinkController` and `TalkLinkResponse` for `GET /v1/talk-links`; verify the response matches the contract
- [x] 2.3 Add `talk-links.feature` and `TalkLinkSteps`, one Cucumber scenario per spec scenario with its Xray key; verify both pass

## 3. Integration

- [x] 3.1 Run `./mvnw -B verify` and verify it is green
