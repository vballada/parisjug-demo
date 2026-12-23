import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { forkJoin, map } from 'rxjs';
import { renderSVG } from 'uqr';
import { Receipt } from './talk-page-data';
import { TalkPageService } from './talk-page.service';
import { timeToProduction } from './time-to-production';

@Component({
  selector: 'app-talk-page',
  templateUrl: './talk-page.html',
})
export class TalkPage {
  private readonly service = inject(TalkPageService);

  /** undefined while loading, null when the links cannot be loaded. */
  protected readonly links = toSignal(
    this.service
      .links()
      .pipe(map((links) => links && links.map((link) => ({ ...link, qrCode: qrCode(link.url) })))),
  );

  private readonly photoUrl = toSignal(this.service.photoUrl(), { initialValue: null });
  protected readonly photoFailed = signal(false);
  protected readonly photo = computed(() => (this.photoFailed() ? null : this.photoUrl()));

  protected readonly receipt = toSignal(
    forkJoin([this.service.receipt(), this.service.liveSince()]).pipe(
      map(
        ([receipt, liveSince]) =>
          receipt && { time: timeToProduction(receipt, liveSince), facts: facts(receipt) },
      ),
    ),
    { initialValue: null },
  );
}

function qrCode(url: string): string {
  return `data:image/svg+xml,${encodeURIComponent(renderSVG(url, { ecc: 'M', border: 4 }))}`;
}

/** The main facts of the run; one that the receipt does not have is left out. */
function facts({ tests, tasks, diff, pullRequests }: Receipt): { label: string; value: string }[] {
  const all = [
    { label: 'Back-end tests passed', value: tests.back && `${tests.back.passed} / ${tests.back.total}` },
    { label: 'Front-end tests passed', value: tests.front && `${tests.front.passed} / ${tests.front.total}` },
    { label: 'Tasks done', value: `${tasks.done} / ${tasks.total}` },
    { label: 'Lines changed', value: diff && `+${diff.insertions} −${diff.deletions}` },
    { label: 'Pull requests', value: pullRequests.map((n) => `#${n}`).join(', ') },
  ];
  return all.flatMap(({ label, value }) => (value ? [{ label, value }] : []));
}
