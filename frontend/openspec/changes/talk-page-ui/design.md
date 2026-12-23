# Design

## Context

The data, the shape of the CI files and the main figure are decided in the Epic's design (`openspec/changes/talk-page/design.md` at the repository root). The look is in `frontend/DESIGN.md`.

## Goals / Non-Goals

**Goals:** one page that works with any of its sources missing.

**Non-Goals:** producing the receipt or the photo; editing links.

## Decisions

- One component `TalkPage` and one service `TalkPageService` in `src/app/talk-page/`. Each source is read on its own and becomes `null` on any error, so one missing source never hides another.
- An answer that is not the expected shape (no `file`, no `tasks`…) counts as missing.
- The receipt is shown once `/actuator/info` has answered or failed, so that the main figure does not change under the reader's eyes.
- The offset of Jira dates (`+0100`) is rewritten to `+01:00` before parsing: not every browser reads the first form.
- QR codes: `uqr`, `renderSVG`, error correction M, a quiet zone of 4 modules, as a data URI in an `<img>`.
- A photo that cannot be loaded is left out, like a missing one.

## Risks / Trade-offs

- The endpoint is built in parallel → the tests stub it with the contract's example.
