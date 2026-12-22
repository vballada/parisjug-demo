import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Links } from './links';
import { Receipt } from './run-files';

const LINKS = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/', position: 3 },
];
const RECEIPT: Receipt = {
  epic: 'APP-171',
  jiraKeys: ['APP-171'],
  startedAt: '2026-12-22T16:44:24.123+0100',
  builtAt: '2026-12-22T16:20:00Z',
  commit: 'abc1234',
  pullRequests: [1],
  runUrl: 'https://github.com/vballada/parisjug-demo/actions/runs/1',
  tests: { back: { passed: 5, total: 6 }, front: null },
  tasks: { done: 18, total: 20 },
  diff: null,
};
const BODIES: Record<string, object> = {
  '/v1/talk-links': LINKS,
  '/run/receipt.json': RECEIPT,
  '/run/selfie.json': { file: 'selfie.png', takenAt: '2026-12-22T16:50:00.000+0100' },
  '/actuator/info': { live: { since: '2026-12-22T16:26:34.123Z' } },
};

describe('Links', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Links],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
  });

  /** Renders the page; a source overridden with null answers 404. */
  async function render(overrides: Record<string, object | null> = {}) {
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Links);
    fixture.detectChanges();
    for (const [url, body] of Object.entries({ ...BODIES, ...overrides })) {
      const request = http.expectOne(url);
      if (body) request.flush(body);
      else request.flush('', { status: 404, statusText: 'Not Found' });
    }
    await fixture.whenStable();
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const all = (id: string) => [...root.querySelectorAll(`[data-testid="${id}"]`)];
    const text = (id: string) => all(id)[0]?.textContent?.trim();
    return { fixture, all, text };
  }

  it('shows each link with its URL and a QR code', async () => {
    const { all } = await render();
    expect(all('talk-link-label').map((e) => e.textContent)).toEqual(LINKS.map((l) => l.label));
    expect(all('talk-link-url').map((e) => e.getAttribute('href'))).toEqual(LINKS.map((l) => l.url));
    const codes = all('qr-code');
    expect(codes.length).toBe(2);
    // Version 3 (29 modules) + a quiet zone of 4 modules on each side.
    expect(codes[0].getAttribute('viewBox')).toBe('0 0 37 37');
    expect(codes[0].querySelector('path')?.getAttribute('d')).toMatch(/^M4 4h1v1h-1z/);
  });

  it('shows the receipt, with "not available" for a missing count', async () => {
    const { text } = await render();
    expect(text('receipt-duration')).toBe('42 min 10 s');
    expect(text('receipt-tests-back')).toBe('5 / 6');
    expect(text('receipt-tests-front')).toBe('not available');
    expect(text('receipt-tasks')).toBe('18 / 20');
  });

  it('keeps the receipt when the app is still starting or its info fails', async () => {
    for (const info of [{ live: { since: 'starting' } }, null]) {
      const { text } = await render({ '/actuator/info': info });
      expect(text('receipt-live')).toBe('not available');
      expect(text('receipt-duration')).toBe('not available');
      expect(text('receipt-commit')).toBe('abc1234');
    }
  });

  it('keeps the links and the photo without a receipt', async () => {
    const { all } = await render({ '/run/receipt.json': null });
    expect(all('receipt-missing').length).toBe(1);
    expect(all('receipt').length).toBe(0);
    expect(all('talk-link').length).toBe(2);
    expect(all('talk-photo').length).toBe(1);
  });

  it('keeps the receipt and the photo without the links', async () => {
    const { all } = await render({ '/v1/talk-links': null });
    expect(all('links-error').length).toBe(1);
    expect(all('receipt').length).toBe(1);
    expect(all('talk-photo')[0].getAttribute('src')).toBe('/run/selfie.png');
  });

  it('shows no image without a photo, or when the image is missing', async () => {
    expect((await render({ '/run/selfie.json': null })).all('talk-photo').length).toBe(0);

    const { all, fixture } = await render();
    all('talk-photo')[0].dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(all('talk-photo').length).toBe(0);
  });
});
