import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, map, of } from 'rxjs';
import { renderSVG } from 'uqr';
import { factsOf, timeToLive } from './run-receipt';
import { TalkPageService } from './talk-page.service';

/** The border is the quiet zone that scanners need around the code. */
const qrCode = (url: string) =>
  `data:image/svg+xml,${encodeURIComponent(renderSVG(url, { border: 4 }))}`;

@Component({
  selector: 'app-links',
  templateUrl: './links.html',
})
export class Links {
  private readonly service = inject(TalkPageService);

  /** Undefined while loading, null when the links cannot be loaded. */
  protected readonly links = toSignal(
    this.service.links().pipe(
      map((links) => links.map((link) => ({ ...link, qr: qrCode(link.url) }))),
      catchError(() => of(null)),
    ),
  );

  protected readonly photo = toSignal(this.service.photoUrl().pipe(catchError(() => of(null))));
  protected readonly photoBroken = signal(false);

  protected readonly receipt = toSignal(
    forkJoin([
      this.service.receipt(),
      this.service.liveSince().pipe(catchError(() => of(null))),
    ]).pipe(
      map(([receipt, liveSince]) => ({
        timeToLive: timeToLive(receipt, liveSince),
        facts: factsOf(receipt),
        runUrl: receipt.runUrl,
      })),
      catchError(() => of(null)),
    ),
  );
}
