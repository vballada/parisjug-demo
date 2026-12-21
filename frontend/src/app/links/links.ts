import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of } from 'rxjs';
import { TalkPageService } from './talk-page.service';

/** The /links page: talk links and their QR codes, the photo of the room, the run receipt, live since. */
@Component({
  selector: 'app-links',
  imports: [DatePipe],
  templateUrl: './links.html',
  styleUrl: './links.css',
})
export class Links {
  private readonly service = inject(TalkPageService);

  // Each source is read on its own: a missing one never hides the others.
  protected readonly links = toSignal(this.service.links().pipe(catchError(() => of([]))), {
    initialValue: [],
  });
  /** undefined while loading, null when there is none (404 until the CI produces it). */
  protected readonly receipt = toSignal(this.service.receipt().pipe(catchError(() => of(null))));
  protected readonly selfie = toSignal(this.service.selfie().pipe(catchError(() => of(null))));
  /** The live-since time, only when it is a date ("starting" or an error show nothing). */
  protected readonly liveSince = toSignal(
    this.service.info().pipe(
      map((info) => info.live?.since ?? null),
      map((since) => (since && !Number.isNaN(Date.parse(since)) ? since : null)),
      catchError(() => of(null)),
    ),
  );

  protected qrCodeUrl(id: string): string {
    return this.service.qrCodeUrl(id);
  }

  protected photoUrl(file: string): string {
    return this.service.photoUrl(file);
  }
}
