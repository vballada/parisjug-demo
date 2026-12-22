import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { AppInfo, Receipt, Selfie, toDate } from './run-files';
import { TalkLink } from './talk-link';

@Injectable({ providedIn: 'root' })
export class TalkPageService {
  private readonly http = inject(HttpClient);

  links(): Observable<TalkLink[]> {
    return this.http.get<TalkLink[]>('/v1/talk-links');
  }

  photoUrl(): Observable<string> {
    return this.http.get<Selfie>('/run/selfie.json').pipe(map((selfie) => `/run/${selfie.file}`));
  }

  receipt(): Observable<Receipt> {
    return this.http.get<Receipt>('/run/receipt.json');
  }

  liveSince(): Observable<Date | null> {
    return this.http.get<AppInfo>('/actuator/info').pipe(map((info) => toDate(info.live?.since)));
  }
}
