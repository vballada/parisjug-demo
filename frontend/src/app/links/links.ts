import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, catchError, of } from 'rxjs';
import { LinksService } from './links.service';
import { qrCode } from './qr-code';
import { TestCount } from './run-info';
import { formatDuration, formatTime, parseTime } from './time';

/** undefined while loading, null when the source is missing or fails. */
function optional<T>(source: Observable<T>) {
  return toSignal(source.pipe(catchError(() => of(null))));
}

function tests(count: TestCount | null | undefined): string | null {
  return count ? `${count.passed} / ${count.total}` : null;
}

@Component({
  selector: 'app-links',
  templateUrl: './links.html',
  styleUrl: './links.css',
})
export class Links {
  private readonly service = inject(LinksService);
  private readonly talkLinks = optional(this.service.links());
  private readonly selfie = optional(this.service.selfie());
  private readonly appInfo = optional(this.service.appInfo());
  protected readonly receipt = optional(this.service.receipt());

  protected readonly linksFailed = computed(() => this.talkLinks() === null);
  protected readonly links = computed(() =>
    (this.talkLinks() ?? []).map((link) => ({ ...link, qr: qrCode(link.url) })),
  );

  protected readonly photoBroken = signal(false);
  protected readonly photo = computed(() => {
    const file = this.selfie()?.file;
    return file && !this.photoBroken() ? `/run/${file}` : null;
  });

  protected readonly rows = computed(() => {
    const receipt = this.receipt();
    if (!receipt) return [];
    const started = parseTime(receipt.startedAt);
    const live = parseTime(this.appInfo()?.live?.since);
    const { tasks, diff } = receipt;
    return [
      { id: 'started', label: 'Started', value: formatTime(started) },
      { id: 'live', label: 'Live', value: formatTime(live) },
      { id: 'duration', label: 'Time to production', value: formatDuration(started, live) },
      { id: 'tests-back', label: 'Back tests passed', value: tests(receipt.tests?.back) },
      { id: 'tests-front', label: 'Front tests passed', value: tests(receipt.tests?.front) },
      { id: 'tasks', label: 'Tasks done', value: tasks ? `${tasks.done} / ${tasks.total}` : null },
      {
        id: 'diff',
        label: 'Lines changed',
        value: diff ? `+${diff.insertions} −${diff.deletions}` : null,
      },
      { id: 'commit', label: 'Commit', value: receipt.commit || null },
    ];
  });
}
