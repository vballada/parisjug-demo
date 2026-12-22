import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of } from 'rxjs';
import { QrCode } from './qr-code';
import { formatRunDate } from './run-date';
import { TalkService } from './talk.service';

/** The value of a source, or null while it loads and when it is missing: one never hides the others. */
function optional<T>(source: Observable<T>) {
  return toSignal(source.pipe(catchError(() => of(null))), { initialValue: null });
}

@Component({
  selector: 'app-talk',
  imports: [QrCode],
  templateUrl: './talk.html',
  styleUrl: './talk.css',
})
export class Talk {
  private readonly service = inject(TalkService);

  /** undefined while loading, 'failed' when the links cannot be loaded. */
  protected readonly links = toSignal(
    this.service.links().pipe(catchError(() => of('failed' as const))),
  );

  private readonly selfie = optional(this.service.selfie());
  protected readonly photoFailed = signal(false);
  protected readonly photoUrl = computed(() => {
    const file = this.selfie()?.file;
    return file && !this.photoFailed() ? `/run/${file}` : null;
  });

  protected readonly receipt = optional(this.service.receipt());
  private readonly appInfo = optional(this.service.appInfo());

  protected readonly stories = computed(() => {
    const receipt = this.receipt();
    return receipt?.jiraKeys.filter((key) => key !== receipt.epic) ?? [];
  });
  protected readonly startedAt = computed(() => formatRunDate(this.receipt()?.startedAt));
  protected readonly liveSince = computed(() => formatRunDate(this.appInfo()?.live?.since));

  /** https://github.com/<owner>/<repo>, taken from the URL of the CI run. */
  protected readonly repository = computed(
    () => this.receipt()?.runUrl?.match(/^(https:\/\/.+?)\/actions\//)?.[1] ?? null,
  );
}
