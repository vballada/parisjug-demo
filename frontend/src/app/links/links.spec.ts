import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { duration, parseDate } from './dates';
import { Links } from './links';
import { Receipt } from './run-files';
import { TalkLink } from './talk-link';

const LINKS: TalkLink[] = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { label: 'Second link', url: 'https://example.org/second', position: 2 },
];

/** Every nullable field is null. */
const BARE_RECEIPT: Receipt = {
  epic: null,
  jiraKeys: [],
  startedAt: null,
  builtAt: '2026-12-22T19:30:00Z',
  commit: 'abc1234',
  pullRequests: [],
  runUrl: null,
  tests: { back: null, front: null },
  tasks: { done: 0, total: 0 },
  diff: null,
};

describe('Links', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Links],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render(answers: Record<string, object | null>) {
    const fixture = TestBed.createComponent(Links);
    fixture.detectChanges();
    for (const url of ['/v1/talk-links', '/run/receipt.json', '/run/selfie.json', '/actuator/info']) {
      const request = http.expectOne(url);
      const body = answers[url];
      if (body) request.flush(body);
      else request.flush('', { status: 404, statusText: 'Not Found' });
    }
    // The QR codes are made asynchronously, outside what whenStable() waits for.
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('.links, [role="alert"]')).not.toBeNull();
    });
    return {
      el: fixture.nativeElement as HTMLElement,
      detectChanges: () => fixture.detectChanges(),
    };
  }

  const byId = (el: HTMLElement, id: string) => el.querySelector(`[data-testid="${id}"]`);

  it('shows the links in the order of the API, each with a QR code', async () => {
    const { el } = await render({ '/v1/talk-links': LINKS });
    const links = [...el.querySelectorAll<HTMLAnchorElement>('[data-testid="talk-link"]')];
    expect(links.map((a) => a.getAttribute('href'))).toEqual(LINKS.map((l) => l.url));
    const codes = [...el.querySelectorAll<HTMLImageElement>('[data-testid="talk-link-qr"]')];
    expect(codes.length).toBe(2);
    expect(codes.every((img) => img.src.startsWith('data:image/svg+xml'))).toBe(true);
    expect(byId(el, 'receipt')).toBeNull();
    expect(byId(el, 'talk-photo')).toBeNull();
  });

  it('says so when the links cannot be loaded', async () => {
    const { el } = await render({});
    expect(el.querySelector('[role="alert"]')!.textContent).toContain('cannot be loaded');
  });

  it('hides the photo when its image fails to load', async () => {
    const { el, detectChanges } = await render({
      '/v1/talk-links': LINKS,
      '/run/selfie.json': { file: 'selfie.jpg', takenAt: '2026-12-22T19:55:00.000+0100' },
    });
    expect(byId(el, 'talk-photo')!.getAttribute('src')).toBe('/run/selfie.jpg');
    byId(el, 'talk-photo')!.dispatchEvent(new Event('error'));
    detectChanges();
    expect(byId(el, 'talk-photo')).toBeNull();
  });

  it('shows a receipt whose optional fields are null while the app starts', async () => {
    const { el } = await render({
      '/v1/talk-links': LINKS,
      '/run/receipt.json': BARE_RECEIPT,
      '/actuator/info': { live: { since: 'starting' } },
    });
    expect(byId(el, 'receipt-started')!.textContent).toContain('unknown');
    expect(byId(el, 'receipt-live')!.textContent).toContain('starting');
    for (const id of ['epic', 'duration', 'tests-back', 'tests-front', 'diff', 'run']) {
      expect(byId(el, `receipt-${id}`)).toBeNull();
    }
  });
});

describe('dates', () => {
  it('parses the dates of Jira and of the app', () => {
    expect(parseDate('2026-12-22T19:50:33.123+0100')!.toISOString()).toBe('2026-12-22T18:50:33.123Z');
    expect(parseDate('2026-12-22T19:30:00Z')!.toISOString()).toBe('2026-12-22T19:30:00.000Z');
    expect(parseDate('starting')).toBeNull();
    expect(parseDate(null)).toBeNull();
  });

  it('formats a duration', () => {
    const start = new Date('2026-12-22T18:00:00Z');
    expect(duration(start, new Date('2026-12-22T18:00:09Z'))).toBe('9 s');
    expect(duration(start, new Date('2026-12-22T18:42:10Z'))).toBe('42 min 10 s');
    expect(duration(start, new Date('2026-12-22T19:02:05Z'))).toBe('1 h 02 min 05 s');
    expect(duration(start, null)).toBeNull();
    expect(duration(start, new Date('2026-12-22T17:00:00Z'))).toBeNull();
  });
});
