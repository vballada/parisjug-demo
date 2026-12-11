import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { BannerMessageService } from './banner-message.service';

@Component({
  selector: 'app-banner',
  templateUrl: './banner.html',
  styleUrl: './banner.css',
})
export class Banner {
  private readonly messages = toSignal(
    inject(BannerMessageService).activeMessages().pipe(catchError(() => of([]))),
    { initialValue: [] },
  );
  private readonly dismissed = signal<ReadonlySet<string>>(new Set());

  protected readonly visible = computed(() =>
    this.messages().filter((m) => !this.dismissed().has(m.id)),
  );

  protected dismiss(id: string): void {
    this.dismissed.update((ids) => new Set(ids).add(id));
  }
}
