---
name: openspec-acceptance-tests
description: "One automated acceptance test per OpenSpec scenario, each mirrored by an Xray Test in Jira and linked to its story. Use during openspec-propose (or explore) of a back or front story change once its spec.md has scenarios and a Jira key: create the Xray Tests first and record their keys in jira-tests.md. Use during openspec-apply-change when writing the acceptance tests: carry each recorded key into the test (@APP-nn Cucumber tag on the back, test_key Playwright annotation on the front)."
---

# OpenSpec acceptance tests (Jira / Xray)

Overlay skill: runs alongside `openspec-propose` / `openspec-apply-change` and `openspec-jira-sync`,
never replaces them. Every scenario added or modified in a **story** change gets exactly one automated
test and one Xray Test (`AGENTS.md` § Acceptance tests). The Epic change has no scenarios: nothing to do.

This skill decides which scenarios exist and which key traces each one. How a test is written, where it
lives and how it runs belongs to the glue skill of the side:

| Change in            | Glue skill                 | Xray Test type | Key carried as                  |
| -------------------- | -------------------------- | -------------- | ------------------------------- |
| `backend/openspec/`  | `backend-acceptance-glue`  | Cucumber       | `@APP-nn` tag on the `Scenario` |
| `frontend/openspec/` | `frontend-acceptance-glue` | Generic        | `test_key` annotation           |

Read the glue skill before either phase: it gives the Xray Test definition and the test file name.

## Key prerequisite

Resolve the story key as `openspec-jira-sync` § Key resolution says (do not re-derive it). No key → skip
the propose phase; the apply phase then writes the tests without a key and the pull request says so.

## Words

- **Capability**: the folder under `specs/<capability>/spec.md` of the change.
- **Scenario slug**: kebab-case of the `#### Scenario:` title.

## Propose phase — create the Xray Tests first

Once per change, after its `spec.md` files have their `ADDED` / `MODIFIED` requirements, before any test
code exists.

1. List every `#### Scenario:` under an `ADDED` or `MODIFIED` requirement.
2. **Reuse before creating** (re-runs and rehearsals): `jira_search` with
   `issuetype = Test AND issue in linkedIssues(<STORY>, "is tested by")`. A Test whose summary equals the
   scenario title is that scenario's Test: keep its key, create nothing.
3. Otherwise create the missing ones with the helper (Xray Cloud sets the Test type and Gherkin only through its
   own API, not through Jira fields), from the repository root, **all in one Bash call, in parallel**, one output
   file per scenario so that each key stays with its title:
   ```bash
   out=$(mktemp -d)
   python3 scripts/xray_create_test.py --type <Cucumber|Generic> --summary "<title 1>" --definition "<definition 1>" > $out/1 2> $out/1.err &
   python3 scripts/xray_create_test.py --type <Cucumber|Generic> --summary "<title 2>" --definition "<definition 2>" > $out/2 2> $out/2.err &
   wait; tail -n +1 $out/*
   ```
   Each file holds the new key only. Empty file → that Test failed: keep the others, report the error of its
   `.err`, and look for the Test by its summary (`jira_search`) before trying again.
4. Link them to the story with the Jira MCP, **all the calls in the same message**: `jira_create_issue_link` with
   `link_type: "Test"`, `inward_issue_key: <TEST>`, `outward_issue_key: <STORY>`. Then **read them back with one
   search**: `jira_search` with `key in (<TEST>, <TEST>…)`, fields `summary,issuelinks`, `limit` 50. Each Test's
   `Test` link must have `outward_issue` = the story (it reads "<TEST> tests <STORY>"; on the story: "is tested by
   <TEST>"). Reversed → `jira_remove_issue_link` on that link id and create it again with the two keys swapped,
   then read back once more. A wrong direction leaves Xray's coverage panel empty without any error.
5. Record the mapping in `<root>/changes/<change>/jira-tests.md`:
   ```markdown
   # Xray Tests of <change> (story APP-nn)

   - <capability>/<scenario-slug>: APP-nn
   ```
   One line per scenario, in spec order. This file is how the apply phase, the pull request and a resumed
   run find the keys.

No Test Plan: the Tests hang on their story, and the CI's result imports create the Test Executions.

## Apply phase — write the tests with their keys

When `openspec-apply-change` reaches the acceptance-test task(s):

1. For each scenario, its key is on its line of `jira-tests.md`. No line → no key: write the test
   without one and list the scenario under "not linked to Xray" in the pull request.
2. Write exactly one test per scenario, translated from its WHEN / THEN, following the glue skill, with
   the key where the glue says.
3. A scenario changed during apply (title or steps) → update its Xray Test summary (`jira_update_issue`)
   so Jira still matches the spec; a scenario removed → say so in the pull request, never delete a Test.

## Guardrails

- Never hard-code Xray or Jira custom field ids; never set the Test type through Jira fields.
- Link direction: inward = the Test, outward = the story, verified by reading back.
- Never weaken an assertion to make a test pass; never report a test as passing if it was not run.
- Project details (paths, frameworks, commands) belong to the glue skills, not here.
- A Jira / Xray failure never blocks the OpenSpec work: report the gap and continue.
