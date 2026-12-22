import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of, switchMap } from 'rxjs';
import { duration, parseDate } from './dates';
import { LinksService } from './links.service';
import { qrCode } from './qr-code';

/** Undefined while loading, null when the source is missing. */
function optional<T>(source: Observable<T>) {
  return toSignal(source.pipe(catchError(() => of(null))));
}

@Component({
  selector: 'app-links',
  imports: [DatePipe],
  templateUrl: './links.html',
  styleUrl: './links.css',
})
export class Links {
  private readonly service = inject(LinksService);

  protected readonly links = optional(
    this.service
      .talkLinks()
      .pipe(
        switchMap((links) =>
          Promise.all(links.map(async (link) => ({ ...link, qr: await qrCode(link.url) }))),
        ),
      ),
  );
  protected readonly receipt = optional(this.service.receipt());
  private readonly selfie = optional(this.service.selfie());
  private readonly info = optional(this.service.appInfo());

  protected readonly photoFailed = signal(false);
  protected readonly photo = computed(() => {
    const file = this.selfie()?.file;
    return file && !this.photoFailed() ? `/run/${file}` : null;
  });

  protected readonly startedAt = computed(() => parseDate(this.receipt()?.startedAt));
  protected readonly liveAt = computed(() => parseDate(this.info()?.live?.since));
  protected readonly starting = computed(() => this.info()?.live?.since === 'starting');
  protected readonly duration = computed(() => duration(this.startedAt(), this.liveAt()));
}
