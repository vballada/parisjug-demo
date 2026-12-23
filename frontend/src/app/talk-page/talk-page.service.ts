import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { Receipt, Selfie, TalkLink } from './talk-page-data';

/** Each source is null when it is missing or not what is expected: one never hides the others. */
@Injectable({ providedIn: 'root' })
export class TalkPageService {
  private readonly http = inject(HttpClient);

  links(): Observable<TalkLink[] | null> {
    return this.read<TalkLink[]>('/v1/talk-links', (links) => Array.isArray(links));
  }

  receipt(): Observable<Receipt | null> {
    return this.read<Receipt>(
      '/run/receipt.json',
      (r) => !!r?.builtAt && !!r.tests && !!r.tasks && Array.isArray(r.pullRequests),
    );
  }

  photoUrl(): Observable<string | null> {
    return this.read<Selfie>('/run/selfie.json', (s) => !!s?.file).pipe(
      map((selfie) => selfie && `/run/${selfie.file}`),
    );
  }

  /** When this version went live: an ISO date, or "starting". */
  liveSince(): Observable<string | null> {
    return this.read<{ live: { since: string } }>('/actuator/info', (i) => !!i?.live?.since).pipe(
      map((info) => info && info.live.since),
    );
  }

  private read<T>(url: string, expected: (body: T) => boolean): Observable<T | null> {
    return this.http.get<T>(url).pipe(
      map((body) => (expected(body) ? body : null)),
      catchError(() => of(null)),
    );
  }
}
