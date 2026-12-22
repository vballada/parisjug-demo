## 1. Contract

- [x] 1.1 Contract written in api/openapi.yaml
- [x] 1.2 Epic pull request opened
- [x] 1.3 Epic approved (auto-approved, demo mode)

## 2. Jira

- [x] 2.1 [Back] story created
- [x] 2.2 [Front] story created
- [x] 2.3 Story keys recorded in proposal.md
- [x] 2.4 Epic description block written

## 3. Stories

- [x] 3.1 Back story: pull request opened
  - APP-269, branch `APP-269-talk-links-api`, https://github.com/vballada/parisjug-demo/pull/36
  - Xray Test: APP-271
  - Run: `./mvnw -B verify` (4 Cucumber scenarios, 1 new), `openspec validate --strict`. Not run: the changesets on Postgres
- [x] 3.2 Front story: pull request opened
  - APP-270, branch `APP-270-talk-page-ui` (back branch merged in), https://github.com/vballada/parisjug-demo/pull/37
  - Xray Tests: APP-272, APP-273, APP-274, APP-275
  - Run: `ng test` (10), `ng build`, Playwright on the full app (6, 4 new), `openspec validate --strict`. Not run: the page with a real receipt and photo, a phone scan from the back of a room

## 4. Close

- [ ] 4.1 Story changes and this change archived (after the front pull request is merged)
