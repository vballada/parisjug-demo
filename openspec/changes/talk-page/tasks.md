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
  - APP-174, branch `APP-174-talk-links-api`, sub-agent a1c9a19ad90c26aad
  - Pull request: https://github.com/vballada/parisjug-demo/pull/24
  - Xray Tests: APP-177 (fresh start serves the three links), APP-179 (sorted by position)
  - Checks run: `./mvnw -B verify` green (5 Cucumber scenarios). Not run: the changesets on Postgres
- [x] 3.2 Front story: pull request opened
  - APP-175, branch `APP-175-talk-page-ui`, sub-agent a519787bc8838eebe
  - Pull request: https://github.com/vballada/parisjug-demo/pull/25
  - Xray Tests: APP-176, APP-178, APP-180 to APP-185, APP-190, APP-191 (one per scenario, see the change's jira-tests.md)
  - Checks run: `npx ng test` (15 passed), `npx ng build`, `npx playwright test` (12 passed, API and run files stubbed). Not run: the page against the real API and run files

## 4. Close

- [ ] 4.1 Story changes and this change archived (after the front pull request is merged)
