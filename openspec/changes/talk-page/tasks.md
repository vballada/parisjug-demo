## 1. Contract

- [x] 1.1 Contract written in api/openapi.yaml
- [x] 1.2 Epic pull request opened
- [x] 1.3 Epic approved (auto-approved, demo mode)

## 2. Jira

- [x] 2.1 [Back] story created (APP-252)
- [x] 2.2 [Front] story created (APP-253)
- [x] 2.3 Story keys recorded in proposal.md
- [x] 2.4 Epic description block written

## 3. Stories

- [x] 3.1 Back story: pull request opened
  - sub-agent: a1c24e7c4f93621fc
  - APP-252, branch `APP-252-talk-links-api`, https://github.com/vballada/parisjug-demo/pull/33
  - Xray Tests: APP-254 (display order), APP-255 (anyone lists the links)
  - Run: `./mvnw -B verify` green (5 Cucumber scenarios). Not run: the changeset on Postgres
- [x] 3.2 Front story: pull request opened
  - sub-agent: a93ad80fbcdd9fb68
  - APP-253, branch `APP-253-talk-page-ui`, https://github.com/vballada/parisjug-demo/pull/34
  - Xray Tests: APP-256 to APP-261, one per scenario
  - Run: 13 unit tests, build, 8 Playwright tests green. Not run: the page with a real receipt and photo, a phone scan of the projected QR codes

## 4. Close

- [ ] 4.1 Story changes and this change archived (after the front pull request is merged)
