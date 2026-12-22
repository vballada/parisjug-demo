import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Receipt, toDate } from './run-files';
import { TalkLink } from './talk-link';
import { TalkPage } from './talk-page';

const QR_CODE = 'data:image/svg+xml;base64,PHN2Zy8+';
const LINKS: TalkLink[] = [
  { id: '1', label: 'OpenSpec', url: 'https://openspec.example/', qrCode: QR_CODE },
  { id: '2', label: 'Demo', url: 'https://demo.example/', qrCode: QR_CODE },
];
const RECEIPT: Receipt = {
  epic: 'APP-1',
  jiraKeys: ['APP-1', 'APP-2'],
  startedAt: '2026-12-22T15:59:45.000+0100',
  builtAt: '2026-12-22T15:15:00Z',
  commit: 'abc1234',
  pullRequests: [7, 8],
  runUrl: null,
  tests: { back: { passed: 5, total: 5 }, front: { passed: 7, total: 8 } },
  tasks: { done: 12, total: 12 },
  diff: { files: 20, insertions: 600, deletions: 4 },
};

describe('toDate', () => {
  it('reads a Jira date, whose offset has no colon', () => {
    expect(toDate('2026-12-22T15:59:45.000+0100')?.toISOString()).toBe('2026-12-22T14:59:45.000Z');
  });

  it('reads an ISO instant', () => {
    expect(toDate('2026-12-22T15:20:00Z')?.toISOString()).toBe('2026-12-22T15:20:00.000Z');
  });

  it('gives null for a value that is not a date', () => {
    expect(toDate('starting')).toBeNull();
    expect(toDate(null)).toBeNull();
    expect(toDate(undefined)).toBeNull();
  });
});

describe('TalkPage', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TalkPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  /** Renders the page; a source left out answers 404. */
  async function render(sources: Record<string, object>) {
    const fixture = TestBed.createComponent(TalkPage);
    fixture.detectChanges();
    for (const url of ['/v1/talk-links', '/run/selfie.json', '/run/receipt.json', '/actuator/info']) {
      const request = http.expectOne(url);
      if (sources[url]) request.flush(sources[url]);
      else request.flush('', { status: 404, statusText: 'Not Found' });
    }
    await fixture.whenStable();
    fixture.detectChanges();
    const all = (id: string) => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(`[data-testid="${id}"]`),
    ];
    return { all, text: (id: string) => all(id).map((el) => el.textContent?.trim()), fixture };
  }

  it('shows the links in order, the photo and the receipt', async () => {
    const { all, text } = await render({
      '/v1/talk-links': LINKS,
      '/run/selfie.json': { file: 'selfie.png', takenAt: '2026-12-22T16:05:00.000+0100' },
      '/run/receipt.json': RECEIPT,
      '/actuator/info': { live: { since: '2026-12-22T15:20:00Z' } },
    });

    expect(text('talk-link-label')).toEqual(['OpenSpec', 'Demo']);
    expect(all('talk-link-url').map((a) => a.getAttribute('href'))).toEqual(LINKS.map((l) => l.url));
    expect(all('talk-link-qr-code')[0].getAttribute('src')).toBe(QR_CODE);
    expect(all('talk-photo')[0].getAttribute('src')).toBe('/run/selfie.png');
    expect(text('receipt-jira-keys')).toEqual(['APP-1, APP-2']);
    expect(text('receipt-started')).toHaveLength(1);
    expect(text('receipt-live')).toHaveLength(1);
    expect(text('receipt-commit')).toEqual(['abc1234']);
    expect(text('receipt-pull-requests')).toEqual(['#7, #8']);
    expect(text('receipt-tests-back')).toEqual(['5 / 5 passed']);
    expect(text('receipt-tests-front')).toEqual(['7 / 8 passed']);
    expect(text('receipt-tasks')).toEqual(['12 / 12 done']);
    expect(text('receipt-diff')).toEqual(['20 files, +600 −4']);
  });

  it('leaves out the receipt lines whose value is unknown', async () => {
    const { all } = await render({
      '/v1/talk-links': LINKS,
      '/run/receipt.json': {
        ...RECEIPT,
        startedAt: null,
        pullRequests: [],
        tests: { back: null, front: null },
        diff: null,
      },
      '/actuator/info': { live: { since: 'starting' } },
    });

    expect(all('receipt')).toHaveLength(1);
    for (const line of ['started', 'live', 'pull-requests', 'tests-back', 'tests-front', 'diff']) {
      expect(all(`receipt-${line}`)).toHaveLength(0);
    }
  });

  it('shows only the links when the photo and the receipt are missing', async () => {
    const { all } = await render({ '/v1/talk-links': LINKS });

    expect(all('talk-link')).toHaveLength(2);
    expect(all('talk-photo')).toHaveLength(0);
    expect(all('receipt')).toHaveLength(0);
    expect(all('talk-links-error')).toHaveLength(0);
  });

  it('hides the photo when its image cannot be displayed', async () => {
    const { all, fixture } = await render({
      '/v1/talk-links': LINKS,
      '/run/selfie.json': { file: 'selfie.jpg', takenAt: '' },
    });

    all('talk-photo')[0].dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(all('talk-photo')).toHaveLength(0);
  });

  it('says when the links cannot be loaded', async () => {
    const { all, text } = await render({});

    expect(all('talk-link')).toHaveLength(0);
    expect(text('talk-links-error')[0]).toContain('The links cannot be loaded');
  });
});
