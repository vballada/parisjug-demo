# Tasks

## 1. Data

- [ ] 1.1 Add `changes/002-talk-link.yaml` (table `talk_link` and its three rows, new changeset ids) and include it in the master changelog; verify the application context starts in the tests
- [ ] 1.2 Add the `TalkLink` entity and `TalkLinkRepository` (ordered by display order); verify the JPA schema validation passes at startup

## 2. API

- [ ] 2.1 Add `TalkLinkService` (read-only transaction), `TalkLinkResponse` and `TalkLinkController` on `GET /v1/talk-links`; verify with the Cucumber scenario of 2.2
- [ ] 2.2 Add `talk-links.feature` and `TalkLinkSteps`, tagged with the Xray Test key of `jira-tests.md`; verify the scenario runs and passes

## 3. Integration check

- [ ] 3.1 Run `./mvnw -B verify` and verify every test is green, the banner scenarios included
