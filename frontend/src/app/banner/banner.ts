import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, merge, of, shareReplay, take, timer } from 'rxjs';
import { BannerMessageService } from './banner-message.service';

@Component({
  selector: 'app-banner',
  templateUrl: './banner.html',
  styleUrl: './banner.css',
})
export class Banner {
  private readonly answer = inject(BannerMessageService)
    .activeMessages()
    .pipe(catchError(() => of([])), shareReplay(1));
  private readonly messages = toSignal(this.answer, { initialValue: [] });
  private readonly dismissed = signal<ReadonlySet<string>>(new Set());

  protected readonly visible = computed(() =>
    this.messages().filter((m) => !this.dismissed().has(m.id)),
  );

  /** The API has answered (or is too slow): the page below can show without being pushed down later. */
  readonly settled = toSignal(
    merge(this.answer, timer(1000)).pipe(take(1), map(() => true)),
    { initialValue: false },
  );

  protected dismiss(id: string): void {
    this.dismissed.update((ids) => new Set(ids).add(id));
  }
}
