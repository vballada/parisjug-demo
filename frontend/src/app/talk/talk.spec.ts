import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppInfo, Receipt, Selfie } from './run-info';
import { Talk } from './talk';
import { TalkLink } from './talk-link';

const LINKS: TalkLink[] = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/', position: 2 },
];
const RECEIPT: Receipt = {
  epic: 'APP-1',
  jiraKeys: ['APP-1', 'APP-2', 'APP-3'],
  startedAt: '2027-01-12T19:05:00.000+0100',
  commit: 'abc1234',
  pullRequests: [7, 8],
  runUrl: 'https://github.com/vballada/parisjug-demo/actions/runs/42',
  tests: { back: { passed: 5, total: 6 }, front: { passed: 9, total: 9 } },
};
const SELFIE: Selfie = { file: 'selfie.jpg', takenAt: '2027-01-12T19:20:00.000+0100' };
const INFO: AppInfo = { live: { since: '2027-01-12T18:42:10Z' } };

interface Sources {
  links?: TalkLink[];
  receipt?: Receipt;
  selfie?: Selfie;
  info?: AppInfo;
}

describe('Talk', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Talk],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  /** Renders the page; a source left out answers 404. */
  async function render(sources: Sources) {
    const fixture = TestBed.createComponent(Talk);
    fixture.detectChanges();
    const answers: [string, object | undefined][] = [
      ['/v1/talk-links', sources.links],
      ['/run/receipt.json', sources.receipt],
      ['/run/selfie.json', sources.selfie],
      ['/actuator/info', sources.info],
    ];
    for (const [url, body] of answers) {
      const request = http.expectOne(url);
      if (body) {
        request.flush(body);
      } else {
        request.flush('', { status: 404, statusText: 'Not Found' });
      }
    }
    http.verify();
    await fixture.whenStable();
    const all = (id: string) => [
      ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>(
        `[data-testid="${id}"]`,
      ),
    ];
    const text = (id: string) => all(id)[0]?.textContent?.trim().replace(/\s+/g, ' ');
    return { fixture, all, text };
  }

  const ALL: Sources = { links: LINKS, receipt: RECEIPT, selfie: SELFIE, info: INFO };

  it('lists the links in the order of the API, each with a QR code', async () => {
    const { all } = await render(ALL);
    expect(all('talk-link-label').map((e) => e.textContent)).toEqual(LINKS.map((l) => l.label));
    expect(all('talk-link').map((e) => e.getAttribute('href'))).toEqual(LINKS.map((l) => l.url));
    expect(all('qr-code').length).toBe(2);
    expect(all('links-error').length).toBe(0);
  });

  it('shows the receipt', async () => {
    const { all, text } = await render(ALL);
    expect(text('receipt-epic')).toBe('APP-1');
    expect(text('receipt-stories')).toBe('APP-2, APP-3');
    expect(text('receipt-started')).toBe('12 Jan 2027, 19:05');
    expect(text('receipt-live')).toBe('12 Jan 2027, 19:42');
    expect(text('receipt-tests-back')).toBe('5 / 6 passed');
    expect(text('receipt-tests-front')).toBe('9 / 9 passed');
    expect(
      [...all('receipt-pull-requests')[0].querySelectorAll('a')].map((a) => a.getAttribute('href')),
    ).toEqual([
      'https://github.com/vballada/parisjug-demo/pull/7',
      'https://github.com/vballada/parisjug-demo/pull/8',
    ]);
    expect(text('receipt-commit')).toBe('abc1234');
    expect(all('receipt-run')[0].getAttribute('href')).toBe(RECEIPT.runUrl);
  });

  it('shows a receipt whose optional fields are empty', async () => {
    const { all, text } = await render({
      ...ALL,
      receipt: {
        ...RECEIPT,
        epic: null,
        jiraKeys: [],
        startedAt: null,
        runUrl: null,
        tests: { back: null, front: null },
      },
      info: { live: { since: 'starting' } },
    });
    expect(text('receipt-commit')).toBe('abc1234');
    expect(text('receipt-pull-requests')).toBe('#7#8');
    for (const id of ['epic', 'stories', 'started', 'live', 'tests-back', 'tests-front', 'run']) {
      expect(all(`receipt-${id}`).length).toBe(0);
    }
  });

  it('says when the links cannot be loaded and keeps the rest', async () => {
    const { all, text } = await render({ ...ALL, links: undefined });
    expect(text('links-error')).toBe('The links cannot be loaded.');
    expect(all('photo').length).toBe(1);
    expect(all('receipt').length).toBe(1);
  });

  it('leaves out only the source that is missing', async () => {
    const { all } = await render({ links: LINKS, selfie: SELFIE });
    expect(all('talk-link').length).toBe(2);
    expect(all('photo')[0].getAttribute('src')).toBe('/run/selfie.jpg');
    expect(all('receipt').length).toBe(0);
    expect(all('links-error').length).toBe(0);
  });

  it('keeps the receipt without the photo and without the live time', async () => {
    const { all } = await render({ links: LINKS, receipt: RECEIPT });
    expect(all('photo').length).toBe(0);
    expect(all('receipt').length).toBe(1);
    expect(all('receipt-live').length).toBe(0);
  });

  it('removes a photo that fails to load', async () => {
    const { fixture, all } = await render(ALL);
    all('photo')[0].dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(all('photo').length).toBe(0);
  });
});
