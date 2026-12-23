# Tasks

## 1. Data

- [ ] 1.1 Add `002-talk-link.yaml` (changesets `003-create-talk-link`, `004-seed-talk-link`) and include it in `db.changelog-master.yaml`; verify the application context starts
- [ ] 1.2 Add the `TalkLink` entity and `TalkLinkRepository`, sorted by position; verify the schema validation passes at startup

## 2. API

- [ ] 2.1 Add `TalkLinkService`, listing the links in display order; verify with the Cucumber scenarios
- [ ] 2.2 Add `TalkLinkController` and `TalkLinkResponse` for `GET /v1/talk-links`; verify the answer matches the `TalkLink` schema of `api/openapi.yaml`
- [ ] 2.3 Add `talk-links.feature` and `TalkLinkSteps`, one scenario per spec scenario, tagged with its Xray Test key; verify both scenarios pass

## 3. Integration check

- [ ] 3.1 Run `./mvnw -B verify`; verify the whole build is green, banner scenarios included
