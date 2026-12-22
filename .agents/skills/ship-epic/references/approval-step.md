# Approval

The single human confirmation of an Epic. It happens on the **Epic pull request**: everything the run
will write after it must be in that pull request or in the report below. Not shown → not approved.

## Report

In chat, short lines, in this order:

1. **Epic**: key, summary, status (`En cours` since Phase 1, or why not), change name, branch, **the Epic
   pull request URL** ("review it there").
2. **Stories**: the two planned stories, summary and change name each; existing children of the Epic that
   will be reused, and any other child (left untouched).
3. **Contract**: one line per new or changed endpoint (method, path, request, responses, security), in
   `api/openapi.yaml`.
4. **Split**: what each story delivers, one line per item (data, endpoint, page, sidebar link…).
5. **Acceptance criteria per story**: the bullets of each story description; the scenarios themselves
   are written by the story runs, which create one Xray Test each.
6. **Then automatically**: create the two stories under the Epic, write the Epic description block, two
   worktrees from the Epic branch, both stories in parallel up to their pull requests (push and pull
   request creation included: this approval covers them).
7. **`DEGRADED:`** so far.

## Auto-approval (`ship epic <EPIC> auto`)

The demo mode: print the report above, then "Auto-approved (demo mode): creating the stories." and go on
with Phase 5; no question, no amend loop. The Epic pull request is still the record of what was approved.
The [contract amendment](#contract-amendment) below is never auto-approved.

## Question

Ask once (Claude Code: AskUserQuestion; Copilot CLI: ask_user):

- **approve** (default): go on with Phase 5;
- **amend**: free text (contract, split, a story's scope or criteria, a name);
- **abort**: stop. The Epic pull request stays open as it is; say so (the user closes it or not).

## Amend loop

Apply the amendment to the Epic change and/or `api/openapi.yaml`, `openspec validate <name>`, commit
(`<EPIC>: amend <what>`), push (the pull request updates), show only what changed, ask again. Repeat
until approve or abort.

## Contract amendment

After approval, when a story answers `CONTRACT_CHANGE`. Same question, but the report is only: the side
that asks, the contract item, the proposed diff of `api/openapi.yaml`, its evidence, and the impact on
the other side.
