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
  - APP-131, branch `APP-131-talk-links-api`, https://github.com/vballada/parisjug-demo/pull/18
  - Xray Tests: APP-133, APP-136
  - Run: `./mvnw -B verify` green (5 Cucumber scenarios, 2 new). Not run: scan with a real phone
- [x] 3.2 Front story: pull request opened
  - APP-132, branch `APP-132-talk-page-ui`, https://github.com/vballada/parisjug-demo/pull/19
  - Xray Tests: APP-134, APP-135, APP-137, APP-138, APP-139, APP-140
  - Run: `ng test` (12), `ng build`, Playwright with stubs (8, 6 new), all green. Not run: the page with the real API, photo and receipt

## 4. Close

- [x] 4.1 Story changes and this change archived (after the front pull request is merged)
