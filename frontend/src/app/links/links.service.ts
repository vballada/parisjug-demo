import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppInfo, Receipt, Selfie } from './run-files';
import { TalkLink } from './talk-link';

@Injectable({ providedIn: 'root' })
export class LinksService {
  private readonly http = inject(HttpClient);

  talkLinks(): Observable<TalkLink[]> {
    return this.http.get<TalkLink[]>('/v1/talk-links');
  }

  receipt(): Observable<Receipt> {
    return this.http.get<Receipt>('/run/receipt.json');
  }

  selfie(): Observable<Selfie> {
    return this.http.get<Selfie>('/run/selfie.json');
  }

  appInfo(): Observable<AppInfo> {
    return this.http.get<AppInfo>('/actuator/info');
  }
}
