import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of } from 'rxjs';
import { formatDuration, parseInstant } from './instant';
import { QrCode } from './qr-code';
import { TalkPageService } from './talk-page.service';

/** undefined while loading, null when the source is missing or fails: one source never hides the others. */
function load<T>(source: Observable<T>) {
  return toSignal<T | null>(source.pipe(catchError(() => of(null))));
}

@Component({
  selector: 'app-links',
  imports: [DatePipe, QrCode],
  templateUrl: './links.html',
  styleUrl: './links.css',
})
export class Links {
  private readonly service = inject(TalkPageService);
  private readonly selfie = load(this.service.selfie());
  private readonly info = load(this.service.info());

  protected readonly links = load(this.service.links());
  protected readonly receipt = load(this.service.receipt());
  protected readonly photoBroken = signal(false);

  protected readonly photo = computed(() => {
    const selfie = this.selfie();
    return selfie && !this.photoBroken()
      ? { src: `/run/${selfie.file}`, takenAt: parseInstant(selfie.takenAt) }
      : null;
  });
  protected readonly startedAt = computed(() => parseInstant(this.receipt()?.startedAt));
  protected readonly liveSince = computed(() => parseInstant(this.info()?.live?.since));
  protected readonly duration = computed(() => formatDuration(this.startedAt(), this.liveSince()));
}
