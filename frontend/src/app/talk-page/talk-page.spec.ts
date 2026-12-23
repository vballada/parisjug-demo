import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TalkPage } from './talk-page';
import { Receipt } from './talk-page-data';
import { timeToProduction } from './time-to-production';

const LINKS = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec' },
  { label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/' },
];
const RECEIPT: Receipt = {
  startedAt: '2027-01-12T19:30:00.000+0100',
  builtAt: '2027-01-12T18:41:00Z',
  pullRequests: [1, 2, 3],
  tests: { back: { passed: 5, total: 5 }, front: { passed: 7, total: 7 } },
  tasks: { done: 20, total: 20 },
  diff: { files: 24, insertions: 812, deletions: 9 },
};

describe('TalkPage', () => {
  /** Renders the page; a source without an answer is a 404. */
  async function render(answers: Record<string, unknown>) {
    TestBed.configureTestingModule({
      imports: [TalkPage],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(TalkPage);
    fixture.detectChanges();
    for (const url of ['/v1/talk-links', '/run/selfie.json', '/run/receipt.json', '/actuator/info']) {
      const request = http.expectOne(url);
      if (url in answers) request.flush(answers[url] as object);
      else request.flush('Not found', { status: 404, statusText: 'Not Found' });
    }
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      all: (id: string) => [...el.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)],
    };
  }

  it('shows the links in order, each with its QR code', async () => {
    const { all } = await render({ '/v1/talk-links': LINKS });
    expect(all('talk-link').map((e) => e.querySelector('a')?.getAttribute('href'))).toEqual(
      LINKS.map((l) => l.url),
    );
    const codes = all('talk-link').map((e) => e.querySelector('img')?.src);
    expect(codes[0]).toMatch(/^data:image\/svg\+xml,/);
    expect(codes[0]).not.toBe(codes[1]);
    expect(all('links-error').length).toBe(0);
  });

  it('says that the links cannot be loaded and still shows the receipt', async () => {
    const { all } = await render({ '/run/receipt.json': RECEIPT });
    expect(all('links-error').length).toBe(1);
    expect(all('time-to-production')[0].textContent).toBe('11 min 00 s');
  });

  it('leaves out the facts that the receipt does not have', async () => {
    const { all } = await render({
      '/v1/talk-links': LINKS,
      '/run/receipt.json': {
        ...RECEIPT,
        startedAt: null,
        tests: { back: null, front: null },
        diff: null,
      },
    });
    expect(all('time-to-production').length).toBe(0);
    expect([...all('receipt')[0].querySelectorAll('dt')].map((e) => e.textContent)).toEqual([
      'Tasks done',
      'Pull requests',
    ]);
  });

  it('treats an unexpected answer as missing', async () => {
    const { all } = await render({
      '/v1/talk-links': LINKS,
      '/run/receipt.json': {},
      '/run/selfie.json': {},
    });
    expect(all('talk-link').length).toBe(2);
    expect(all('receipt').length + all('photo').length).toBe(0);
  });

  it('leaves out a photo that cannot be loaded', async () => {
    const { all, fixture } = await render({
      '/run/selfie.json': { file: 'selfie.jpg', takenAt: '2027-01-12T19:42:10.000+0100' },
    });
    expect(all('photo')[0].getAttribute('src')).toBe('/run/selfie.jpg');
    all('photo')[0].dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(all('photo').length).toBe(0);
  });
});

describe('timeToProduction', () => {
  it('ends when the version went live, else when it was built', () => {
    expect(timeToProduction(RECEIPT, '2027-01-12T18:42:04Z')).toBe('12 min 04 s');
    expect(timeToProduction(RECEIPT, 'starting')).toBe('11 min 00 s');
    expect(timeToProduction(RECEIPT, null)).toBe('11 min 00 s');
  });

  it('counts in hours from one hour on', () => {
    expect(timeToProduction(RECEIPT, '2027-01-12T19:35:00Z')).toBe('1 h 05 min');
  });

  it('is unknown without a start', () => {
    expect(timeToProduction({ ...RECEIPT, startedAt: null }, '2027-01-12T18:42:04Z')).toBeNull();
  });
});
