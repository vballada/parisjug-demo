## 1. Contract

- [x] 1.1 Contract written in api/openapi.yaml
- [x] 1.2 Epic pull request opened
- [x] 1.3 Epic approved (auto-approved, demo mode)

## 2. Jira

- [x] 2.1 [Back] story created (APP-217)
- [x] 2.2 [Front] story created (APP-218)
- [x] 2.3 Story keys recorded in proposal.md
- [x] 2.4 Epic description block written

## 3. Stories

- [x] 3.1 Back story: pull request opened
  - Sub-agent: aaad27b24c26cbc70, branch APP-217-talk-links-api
  - Pull request: https://github.com/vballada/parisjug-demo/pull/29
  - Xray Tests: APP-219 (Anyone lists the talk links), APP-220 (The three links of the talk are returned in order)
  - Checks run: `./mvnw -B verify` green, 5 Cucumber scenarios. Not run: the changelog against Postgres
- [x] 3.2 Front story: pull request opened
  - Sub-agent: a7bc53e821e354dd6, branch APP-218-talk-page-ui
  - Pull request: https://github.com/vballada/parisjug-demo/pull/30
  - Xray Tests: APP-223, APP-224, APP-225, APP-226, APP-228, APP-229, APP-231, APP-232, APP-233 (scenario per key in the change's `jira-tests.md`)
  - Checks run: 17 unit tests, `ng build`, 12 Playwright tests, all green. Not run: the page against the real endpoint and `/run/` files, a phone scan from a projected screen

## 4. Close

- [ ] 4.1 Story changes and this change archived (after the front pull request is merged)
