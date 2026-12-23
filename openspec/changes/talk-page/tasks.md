## 1. Contract

- [x] 1.1 Contract written in api/openapi.yaml
- [x] 1.2 Epic pull request opened
- [x] 1.3 Epic approved (auto-approved, demo mode)

## 2. Jira

- [x] 2.1 [Back] story created: APP-313
- [x] 2.2 [Front] story created: APP-314
- [x] 2.3 Story keys recorded in proposal.md
- [x] 2.4 Epic description block written

## 3. Stories

- [x] 3.1 Back story: pull request opened
  - APP-313, branch `APP-313-talk-links-api`, sub-agent aea781c7b98679896
  - Pull request: https://github.com/vballada/parisjug-demo/pull/45
  - Xray Test: APP-315
  - Run: `./mvnw -B verify` passed (4 of 4 Cucumber scenarios). Not run: the changeset on Postgres
- [x] 3.2 Front story: pull request opened
  - APP-314, branch `APP-314-talk-page-ui`, sub-agent a444617cfebacd7f6
  - Pull request: https://github.com/vballada/parisjug-demo/pull/46
  - Xray Tests: APP-316, APP-317, APP-318, APP-319, APP-320, APP-321
  - Run: `ng test` (14 passed), `ng build`, Playwright on the full app (8 passed). Not run: a phone scan of the QR codes, the page with a real photo and receipt

## 4. Close

- [ ] 4.1 Story changes and this change archived (after the front pull request is merged)
