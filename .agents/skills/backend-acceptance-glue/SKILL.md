---
name: backend-acceptance-glue
description: "How acceptance tests are implemented in the back end of this repo (backend/, Spring Boot 4): Cucumber feature files under src/test/resources/features/, step definitions in demo.banner.acceptance with MockMvc, the @APP-nn tag of each scenario, the Xray Cucumber Test definition, how to run them (./mvnw verify) and what the CI needs. Use whenever a .feature file or a step definition is written, extended or debugged, and when openspec-acceptance-tests runs for a change in backend/openspec/."
---

# Acceptance-test glue — back end

Back-end counterpart of the generic `openspec-acceptance-tests` skill: that one decides which scenarios
exist and which key traces them; this one says how they are implemented here. Reference: the banner
feature (`backend/src/test/resources/features/banner-messages.feature`, Xray Tests APP-43..45).

## For the propose phase

- Xray Test type: **Cucumber**.
- `--definition`: the scenario's steps, one per line, exactly as they will be in the feature file
  (`Given …`, `When …`, `Then …`, `And …`), without the `Scenario:` line and without the tag. Write the
  step texts now, reusing existing ones (below), so Jira and the feature file match.

## Rules

- **Endpoints are tested by these acceptance tests**, not by a separate controller test.
- One feature file per capability: `backend/src/test/resources/features/<capability>.feature`, one
  `Feature:` with one `Scenario:` per OpenSpec scenario, the scenario title copied from the spec.
- The tag goes on the line right above its `Scenario:`, and it is **only** the Xray Test key:
  `@APP-nn` (from `jira-tests.md`). The Xray import matches results to Tests by this tag. No key →
  no tag.
- First lines of the file: the comment the banner feature has, pointing to the spec
  (`backend/openspec/specs/<capability>/spec.md`).

```gherkin
# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-65
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the response status is 200
    And the talk links are ordered by position
```

## Layout

- Suite: `CucumberAcceptanceTest` (`@Suite`, engine `cucumber`, package `features`); wiring:
  `CucumberSpringConfiguration` (the only `@CucumberContextConfiguration`: `@SpringBootTest`,
  `@AutoConfigureMockMvc`, profile `test`). Do not add a second one.
- Steps: `backend/src/test/java/demo/banner/acceptance/`, one class per capability
  (`<Capability>Steps`, e.g. `TalkLinkSteps`). Glue package and plugins are in
  `src/test/resources/junit-platform.properties`.
- Startup data comes from Liquibase changesets (H2 in memory, recreated at each start). A scenario that
  needs other data inserts it through the repository in a `Given` step, and cleans what it inserted in a
  `@Before` of its own class.

## Writing steps

- Reuse before adding: every step class shares one glue, so **the same step text in two classes is an
  `AmbiguousStepDefinitionsException`**. Search `src/test/java` for the text first; parameterise with
  Cucumber Expressions (`{string}`, `{int}`) rather than near-duplicates.
- `{string}` parameters are quoted in the feature file.
- `(s)` in a Cucumber Expression is optional text; write `link\\(s\\)` for literal parentheses
  (symptom: `UndefinedStepException` for a step that visibly exists).
- HTTP through the autowired `MockMvc`; keep the last `MvcResult` in a field; assert with AssertJ.
- Writes on `/v1/**`: header `Authorization: Bearer test-admin-token` (the `test` profile's
  `app.admin-token`); a "non-admin" call sends no header.
- Assert what the scenario's THEN says (status, order, content); never loosen an assertion to go green.

## Running

```bash
cd backend && ./mvnw -B verify
```

It runs the Cucumber suite with the other tests. Check the new scenarios appear in the `pretty` output and
pass. Not run (no Java 25, network down) → say so in the pull request; never report it as passed.

## CI constraints (do not change)

- The Cucumber JSON stays `backend/target/cucumber.json` (`junit-platform.properties`): the CI uploads it
  and imports it into Xray, where each `@APP-nn` tag lands on its Test.
- Feature files stay under `src/test/resources/features/` (`@SelectPackages("features")`).
