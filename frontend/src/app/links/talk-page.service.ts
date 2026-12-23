import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { RunReceipt, Selfie } from './run-receipt';
import { TalkLink } from './talk-link';

@Injectable({ providedIn: 'root' })
export class TalkPageService {
  private readonly http = inject(HttpClient);

  links(): Observable<TalkLink[]> {
    return this.http.get<TalkLink[]>('/v1/talk-links');
  }

  receipt(): Observable<RunReceipt> {
    return this.http.get<RunReceipt>('/run/receipt.json');
  }

  photoUrl(): Observable<string> {
    return this.http.get<Selfie>('/run/selfie.json').pipe(map(({ file }) => `/run/${file}`));
  }

  /** An ISO instant, or the text "starting". */
  liveSince(): Observable<string | null> {
    return this.http
      .get<{ live?: { since?: string } }>('/actuator/info')
      .pipe(map((info) => info.live?.since ?? null));
  }
}
