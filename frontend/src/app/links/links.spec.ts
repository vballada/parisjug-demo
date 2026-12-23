import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Links } from './links';
import { RunReceipt, factsOf, timeToLive } from './run-receipt';
import { TalkLink } from './talk-link';

const LINKS: TalkLink[] = [
  { id: '2', label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/' },
  { id: '1', label: 'The demo repository', url: 'https://github.com/vballada/parisjug-demo' },
];

const RECEIPT: RunReceipt = {
  epic: 'APP-1',
  jiraKeys: ['APP-1'],
  startedAt: '2027-01-12T19:00:00.000+0100',
  builtAt: '2027-01-12T18:10:00Z',
  commit: 'abc1234',
  pullRequests: [1, 2],
  runUrl: 'https://github.com/example/demo/actions/runs/42',
  tests: { back: { passed: 5, total: 5 }, front: { passed: 6, total: 7 } },
  tasks: { done: 19, total: 20 },
  diff: { files: 24, insertions: 812, deletions: 9 },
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

  /** Renders the page; a source without an answer fails with a 404. */
  async function render(answers: Record<string, object>) {
    const fixture = TestBed.createComponent(Links);
    fixture.detectChanges();
    for (const url of ['/v1/talk-links', '/run/selfie.json', '/actuator/info', '/run/receipt.json']) {
      const request = http.expectOne(url);
      if (answers[url]) request.flush(answers[url]);
      else request.flush(null, { status: 404, statusText: 'Not Found' });
    }
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return { fixture, all: (id: string) => [...el.querySelectorAll(`[data-testid="${id}"]`)] };
  }

  it('shows the links in the order received, without the blocks that have no data', async () => {
    const { all } = await render({ '/v1/talk-links': LINKS });
    expect(all('talk-link').map((a) => a.textContent)).toEqual(['The slides', 'The demo repository']);
    expect(all('talk-link').map((a) => a.getAttribute('href'))).toEqual(LINKS.map((l) => l.url));
    expect(all('talk-link-qr').length).toBe(2);
    expect(all('links-error').length).toBe(0);
    expect(all('talk-photo').length).toBe(0);
    expect(all('run-receipt').length).toBe(0);
  });

  it('says when the links cannot be loaded and still shows the receipt', async () => {
    const { all } = await render({ '/run/receipt.json': RECEIPT });
    expect(all('links-error').length).toBe(1);
    expect(all('time-to-live')[0].textContent).toBe('10 min 00 s');
  });

  it('removes the photo when its image does not load', async () => {
    const { fixture, all } = await render({ '/run/selfie.json': { file: 'selfie.jpg', takenAt: '' } });
    expect(all('talk-photo')[0].getAttribute('src')).toBe('/run/selfie.jpg');
    all('talk-photo')[0].dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(all('talk-photo').length).toBe(0);
  });
});

describe('Run receipt', () => {
  it('measures the time from the start of the Epic to the page being live', () => {
    expect(timeToLive(RECEIPT, '2027-01-12T18:12:04.123456Z')).toBe('12 min 04 s');
    expect(timeToLive(RECEIPT, '2027-01-12T19:05:30Z')).toBe('1 h 05 min');
  });

  it('uses the build time when the live time is not usable', () => {
    expect(timeToLive(RECEIPT, 'starting')).toBe('10 min 00 s');
    expect(timeToLive(RECEIPT, null)).toBe('10 min 00 s');
  });

  it('has no time without a start, or with a start after the end', () => {
    expect(timeToLive({ ...RECEIPT, startedAt: null }, '2027-01-12T18:12:04Z')).toBeNull();
    expect(timeToLive(RECEIPT, '2027-01-12T17:00:00Z')).toBeNull();
  });

  it('leaves the missing facts out', () => {
    expect(factsOf(RECEIPT).map((f) => f.value)).toEqual([
      '5 / 5', '6 / 7', '19 / 20', '#1, #2', '24 files, +812 −9', 'abc1234',
    ]);
    const bare: RunReceipt = {
      ...RECEIPT, tests: { back: null, front: null }, tasks: { done: 0, total: 0 }, pullRequests: [], diff: null,
    };
    expect(factsOf(bare)).toEqual([{ label: 'Commit', value: 'abc1234' }]);
  });
});
