# Tasks

## 1. Data

- [ ] 1.1 Add `changes/002-talk-link.yaml` (table `talk_link`, the three links) and include it in the master changelog; verify the application context starts on H2
- [ ] 1.2 Add the `TalkLink` entity and `TalkLinkRepository` (sorted by position); verify Hibernate's schema validation passes at startup

## 2. API

- [ ] 2.1 Add `TalkLinkService` (read-only transaction); verify it compiles and is used by the controller
- [ ] 2.2 Add `TalkLinkController` and `TalkLinkResponse` for `GET /v1/talk-links`; verify the response matches `api/openapi.yaml`
- [ ] 2.3 Add `features/talk-links.feature` and `TalkLinkSteps`, one Cucumber scenario per spec scenario, tagged with its Xray Test key; verify both scenarios pass

## 3. Integration check

- [ ] 3.1 Run `./mvnw -B verify` and verify the whole build is green, banner scenarios included
