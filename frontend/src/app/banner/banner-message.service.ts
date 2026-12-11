import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BannerMessage } from './banner-message';

@Injectable({ providedIn: 'root' })
export class BannerMessageService {
  private readonly http = inject(HttpClient);

  activeMessages(): Observable<BannerMessage[]> {
    return this.http.get<BannerMessage[]>('/v1/banner-messages');
  }
}
