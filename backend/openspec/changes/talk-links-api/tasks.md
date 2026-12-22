## 1. Data

- [ ] 1.1 Add `002-talk-link.yaml` (table `talk_link` and its three rows) and include it in `db.changelog-master.yaml`
- [ ] 1.2 Add the `TalkLink` entity and `TalkLinkRepository`

## 2. API

- [ ] 2.1 Add `TalkLinkService`
- [ ] 2.2 Add `TalkLinkController` and `TalkLinkResponse` for `GET /v1/talk-links`

## 3. Tests

- [ ] 3.1 Add `talk-links.feature` and `TalkLinkSteps`, one Cucumber scenario tagged with its Xray Test key
- [ ] 3.2 `./mvnw verify` is green
