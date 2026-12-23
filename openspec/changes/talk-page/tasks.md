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
  - APP-293, branch `APP-293-talk-links-api`, sub-agent a8674a9129857bce8
  - Pull request: https://github.com/vballada/parisjug-demo/pull/41
  - Xray Tests: APP-295, APP-296
  - Checks run: `./mvnw -B verify` green (5 Cucumber scenarios). Not run: start on Postgres
- [x] 3.2 Front story: pull request opened
  - APP-294, branch `APP-294-talk-page-ui`, sub-agent a198365a3425c6fac
  - Pull request: https://github.com/vballada/parisjug-demo/pull/42 (includes the back branch)
  - Xray Tests: APP-297, APP-298, APP-299, APP-300, APP-301, APP-302, APP-303
  - Checks run: unit tests (13), build, Playwright on the full app (9), screenshots looked at. Not run: real photo and receipt (made at deploy), scan of a QR code with a phone

## 4. Close

- [ ] 4.1 Story changes and this change archived (after the front pull request is merged)
