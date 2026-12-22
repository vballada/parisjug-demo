# Tasks

## 1. Data

- [ ] 1.1 Add changeset file `002-talk-link.yaml` (ids from 003: table `talk_link`, three links), include it in the master; verify the app context starts
- [ ] 1.2 Add the `TalkLink` entity and `TalkLinkRepository` (sorted by display order); verify Hibernate schema validation passes

## 2. API

- [ ] 2.1 Add `TalkLinkService` (read-only); verify through the acceptance tests of 2.3
- [ ] 2.2 Add `TalkLinkController` and `TalkLinkResponse` for `GET /v1/talk-links`; verify the response matches the contract
- [ ] 2.3 Add `talk-links.feature` and `TalkLinkSteps`, one Cucumber scenario per spec scenario with its Xray key; verify both pass

## 3. Integration

- [ ] 3.1 Run `./mvnw -B verify` and verify it is green
