# Tasks

## 1. Data (Liquibase)

- [x] 1.1 Create `src/main/resources/db/changelog/changes/002-talk-link.yaml`: changeset creating `talk_link` (`id` uuid PK, `title` varchar(100) not null, `url` varchar(500) not null, `position` int not null unique) and changeset inserting the three links with the contract's UUIDs; include it after `001-banner-message.yaml` in `db.changelog-master.yaml`. Verify: the application context starts in `./mvnw verify` (Liquibase applies on H2)

## 2. Entity and repository

- [x] 2.1 Add the `TalkLink` entity (package `demo.banner.talk`, table `talk_link`) and `TalkLinkRepository` with `findAllByOrderByPositionAsc`. Verify: Hibernate schema validation passes when the context starts

## 3. Service

- [x] 3.1 Add `com.google.zxing:core` (pinned version) to `pom.xml`. Verify: `./mvnw -B -q dependency:resolve` succeeds through the configured mirror
- [x] 3.2 Add `QrCodeRenderer` (ZXing, error correction M, margin 4, UTF-8, one cell per module → SVG with `viewBox`, white background, black rects) and `TalkLinkService` (links by position, QR code of a link, `TalkLinkNotFoundException` for an unknown id). Verify: compiles; behaviour checked by the acceptance scenarios of group 5

## 4. Controller

- [x] 4.1 Add `TalkLinkResponse` (record `id, title, url, position`, static `from`) and `TalkLinkController`: `GET /v1/talk-links` (JSON), `GET /v1/talk-links/{id}/qr-code` (`image/svg+xml`), `@ExceptionHandler` → 404. Verify: acceptance scenarios of group 5

## 5. Acceptance tests (Cucumber)

- [x] 5.1 Write `src/test/resources/features/talk-links.feature`: one scenario per spec scenario, each tagged with its Xray key from `jira-tests.md`, steps as in the Xray Test definitions. Verify: the four scenarios appear in the Cucumber output
- [x] 5.2 Write `src/test/java/demo/banner/acceptance/TalkLinkSteps.java` (MockMvc; SVG parsed and decoded with ZXing `QRCodeReader`; quiet zone and error correction level read from the decode). Verify: no undefined or ambiguous step

## 6. Verification

- [x] 6.1 Run `./mvnw -B verify` from `backend/`. Verify: build green, the four talk-links scenarios and the banner scenarios pass, `target/cucumber.json` contains the four `@APP-nn` tags

## Workflow follow-up

- Archive the change after its pull request is merged.
