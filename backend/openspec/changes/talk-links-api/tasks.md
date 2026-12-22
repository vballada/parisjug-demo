# Tasks

## 1. Data

- [x] 1.1 Add `002-talk-link.yaml` (changesets `003-create-talk-link`, `004-seed-talk-link`) and include it in `db.changelog-master.yaml` after `001`; verify the application context starts in the tests
- [x] 1.2 Add the `TalkLink` entity and `TalkLinkRepository` (ordered by position) in `demo.banner.link`; verify Hibernate's schema validation passes at startup

## 2. API

- [x] 2.1 Add `TalkLinkService` (read-only transaction); verify it compiles and is covered by the scenarios of 2.3
- [x] 2.2 Add `TalkLinkResponse` and `TalkLinkController` for `GET /v1/talk-links`; verify the JSON has the fields of `TalkLink` in `../api/openapi.yaml`
- [x] 2.3 Write `talk-links.feature` and `TalkLinkSteps`, one Cucumber scenario per spec scenario, tagged with the keys of `jira-tests.md`; verify both scenarios pass

## 3. Integration check

- [x] 3.1 Run `./mvnw -B verify`; verify the whole build is green, banner scenarios included
