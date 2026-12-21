# Design

## Context

See proposal.md for the why, and the Epic design (`openspec/changes/talk-page/design.md` at the repo root)
for the contract decisions. The front today has a shell (`app.html`: top bar, sidebar, banner, router
outlet), a Home page and a 404 page. `src/app/banner/` is the pattern to follow: a type mirroring a schema
of `api/openapi.yaml`, an `@Injectable` service using `inject(HttpClient)`, a standalone component reading
it through `toSignal(... .pipe(catchError(() => of(...))))`, `data-testid` attributes in the template.
`proxy.conf.json` already proxies `/v1`, `/actuator` and `/run` for `ng serve`.

## Goals / Non-Goals

**Goals:** one page that degrades gracefully: each source (links, photo, receipt, info) is read on its
own, so a missing one never hides the others.

**Non-Goals:** editing links; generating QR codes in the browser; polling for a receipt that appears
later (a reload is enough).

## Decisions

### Files

`src/app/links/`:

- `talk-page.models.ts`: `TalkLink`, `TestCount`, `RunReceipt`, `Selfie`, `AppInfo`, each commented
  "Mirrors the <X> schema of api/openapi.yaml"; nullable contract fields typed `T | null`.
- `talk-page.service.ts`: `links()`, `receipt()`, `selfie()`, `info()` (one `HttpClient.get` each), and
  `qrCodeUrl(id)` / `photoUrl(file)` building `/v1/talk-links/{id}/qr-code` and `/run/{file}`.
- `links.ts` / `links.html` / `links.css`: the `Links` page component.

### One signal per source, with a distinct "missing" state

Each call becomes a signal through `toSignal`, mapped so the template can tell loading from missing:
links → `TalkLink[]` (error → `[]`); receipt and selfie → the value, or `null` on any error (404 is the
normal "not produced yet" case); info → its `live.since` when it is a date, else `null` (`"starting"`
or an error show nothing). The receipt uses `undefined` while loading, so "No receipt available yet"
does not flash before the answer. Alternative considered: one `forkJoin` — rejected, one failure would
hide everything.

### Links in the API order

The list is shown as received: the API orders by `position`. The front does not re-sort (the contract
makes the order the API's job; re-sorting would hide a back-end bug the back story owns).

### QR codes as plain images

`<img [src]="qrCodeUrl(link.id)" [alt]="'QR code for ' + link.title">`, sized by CSS at
`min(100%, 320px)` square with `image-rendering: pixelated`. The SVG scales, so the projected size is a
CSS matter only. The URL link opens in a new tab (`target="_blank" rel="noopener"`).

### Dates

Shown with Angular's `DatePipe` (`'d MMM y, HH:mm'`), in the browser's time zone (the audience's: Paris).
The pipe parses the CI's `+0100` offsets as well as `Z`. The Playwright tests pin `timezoneId:
'Europe/Paris'` so their expected texts are stable.

### Receipt layout

A definition list (`<dl>`), one `data-testid` per field (`receipt-epic`, `receipt-jira-keys`,
`receipt-commit`, `receipt-pull-requests`, `receipt-tests-back`, `receipt-tests-front`, `receipt-tasks`,
`receipt-diff`, `receipt-run-url`, `receipt-started-at`, `receipt-built-at`). Null fields show "—".
Test counts read `passed / total`, tasks `done / total`, the diff `N files, +I −D`.

### Routing and sidebar

`{ path: 'links', component: Links, title: 'Links · My App' }` before `'**'`; a sidebar `<a
routerLink="/links" routerLinkActive="active">` with an `.icon` span (🔗) and a "Links" label.

## Risks / Trade-offs

- [The back story is not merged on this branch] → the Playwright tests stub `/v1/talk-links`, the QR
  image, `/run/*` and `/actuator/info` from the contract examples; the real integration is checked after
  both merges (deploy).
- [A stubbed shape could drift from the contract] → stubs copy the `example` values of `api/openapi.yaml`
  verbatim; the types mirror its schemas.
