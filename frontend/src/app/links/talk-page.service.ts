import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AppInfo, RunReceipt, Selfie, TalkLink } from './talk-page.models';

/** Everything the talk page reads, as api/openapi.yaml defines it. */
@Injectable({ providedIn: 'root' })
export class TalkPageService {
  private readonly http = inject(HttpClient);

  links(): Observable<TalkLink[]> {
    return this.http.get<TalkLink[]>('/v1/talk-links');
  }

  receipt(): Observable<RunReceipt> {
    return this.http.get<RunReceipt>('/run/receipt.json');
  }

  selfie(): Observable<Selfie> {
    return this.http.get<Selfie>('/run/selfie.json');
  }

  info(): Observable<AppInfo> {
    return this.http.get<AppInfo>('/actuator/info');
  }

  qrCodeUrl(id: string): string {
    return `/v1/talk-links/${encodeURIComponent(id)}/qr-code`;
  }

  photoUrl(file: string): string {
    return `/run/${encodeURIComponent(file)}`;
  }
}
