## 1. Contract

- [x] 1.1 Contract written in api/openapi.yaml
- [x] 1.2 Epic pull request opened
- [x] 1.3 Epic approved

## 2. Jira

- [x] 2.1 [Back] story created
- [x] 2.2 [Front] story created
- [x] 2.3 Story keys recorded in proposal.md
- [x] 2.4 Epic description block written

## 3. Stories

- [x] 3.1 Back story: pull request opened
  - APP-74, branch `APP-74-talk-links-api`, worktree `../parisjug-demo-APP-74`, sub-agent `a5d401b2ffd51a03e`
  - Pull request: https://github.com/vballada/parisjug-demo/pull/10
  - Xray Tests: APP-94 (lists the talk links), APP-95 (QR code encodes the URL), APP-96 (unknown link 404),
    APP-97 (quiet zone + error correction M)
  - Checks run: `./mvnw -B verify` passed (7 Cucumber scenarios); `openspec validate --strict` passed;
    negative check (margin 2, level L) made APP-97 fail, then restored
  - Not run: the changeset on Postgres (none locally); manual calls on a running app
- [x] 3.2 Front story: pull request opened
  - APP-75, branch `APP-75-talk-page-ui`, worktree `../parisjug-demo-APP-75`, sub-agent `aa6d0cb8d7804de7e`
  - Pull request: https://github.com/vballada/parisjug-demo/pull/9
  - Xray Tests: APP-84 to APP-91 (sidebar, links in order, QR codes, photo / no photo, receipt / no receipt,
    live since)
  - Checks run: `npx ng test --watch=false` passed (12 tests); `npx ng build` passed; Playwright on the full app
    (port 8081) passed 10/10; `openspec validate --strict` passed
  - Not run: against the real back end (stubbed from the contract) and the real `/run/*` files (deploy only)

Epic pull request #8 was merged before the stories finished: the delivery is recorded in a follow-up pull
request (`APP-60-record-delivery`, `openspec/` only, not deployed).

## 4. Close

- [x] 4.1 Story changes and this change archived (after the front pull request is merged)
