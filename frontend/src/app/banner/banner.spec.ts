import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Banner } from './banner';
import { BannerMessage } from './banner-message';

const MESSAGES: BannerMessage[] = [
  { id: '1', text: 'Hello Paris JUG!', severity: 'INFO', startsAt: '2026-01-01T00:00:00Z' },
  { id: '2', text: 'A brand new banner', severity: 'SUCCESS', startsAt: '2026-01-01T00:00:00Z' },
];

describe('Banner', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Banner],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render() {
    const fixture = TestBed.createComponent(Banner);
    fixture.detectChanges();
    http.expectOne('/v1/banner-messages').flush(MESSAGES);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows one banner per active message, coloured by severity', async () => {
    const el = await render();
    const banners = el.querySelectorAll('[data-testid="banner-message"]');
    expect(banners.length).toBe(2);
    expect(banners[0].textContent).toContain('Hello Paris JUG!');
    expect(banners[0].classList).toContain('info');
    expect(banners[1].classList).toContain('success');
  });

  it('hides a message once dismissed', async () => {
    const fixture = TestBed.createComponent(Banner);
    fixture.detectChanges();
    http.expectOne('/v1/banner-messages').flush(MESSAGES);
    await fixture.whenStable();
    fixture.detectChanges();
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.close')!.click();
    fixture.detectChanges();
    const banners = (fixture.nativeElement as HTMLElement).querySelectorAll('[data-testid="banner-message"]');
    expect(banners.length).toBe(1);
    expect(banners[0].textContent).toContain('A brand new banner');
  });

  it('shows nothing when the API is down', async () => {
    const fixture = TestBed.createComponent(Banner);
    fixture.detectChanges();
    http.expectOne('/v1/banner-messages').error(new ProgressEvent('error'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('[data-testid="banner-message"]').length).toBe(0);
  });
});
