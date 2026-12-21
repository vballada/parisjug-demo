import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TalkPageService } from './talk-page.service';

describe('TalkPageService', () => {
  let service: TalkPageService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(TalkPageService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('reads each source from its contract URL', () => {
    service.links().subscribe();
    service.receipt().subscribe();
    service.selfie().subscribe();
    service.info().subscribe();
    for (const url of ['/v1/talk-links', '/run/receipt.json', '/run/selfie.json', '/actuator/info']) {
      expect(http.expectOne(url).request.method).toBe('GET');
    }
  });

  it('builds the QR code and photo URLs', () => {
    expect(service.qrCodeUrl('3b8e1f0a-6c2d-4e5f-9a1b-0c2d3e4f5a61')).toBe(
      '/v1/talk-links/3b8e1f0a-6c2d-4e5f-9a1b-0c2d3e4f5a61/qr-code',
    );
    expect(service.photoUrl('selfie.jpg')).toBe('/run/selfie.jpg');
  });
});
