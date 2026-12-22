import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import jsQR from 'jsqr';
import { Links } from './links';
import { qrCode } from './qr-code';
import { Receipt } from './run-info';
import { TalkLink } from './talk-link';
import { formatDuration, parseTime } from './time';

const LINKS: TalkLink[] = [
  { id: '1', title: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec' },
  { id: '2', title: 'The slides', url: 'https://vballada.github.io/parisjug-slides/' },
];

const RECEIPT: Receipt = {
  startedAt: '2026-12-22T18:36:04.000+0100',
  commit: 'abc1234',
  tests: { back: { passed: 9, total: 9 }, front: { passed: 7, total: 8 } },
  tasks: { done: 20, total: 21 },
  diff: { files: 30, insertions: 1200, deletions: 15 },
};

/** Draws the path as the browser would, then reads it back with an independent QR decoder. */
function decode({ size, path }: { size: number; path: string }): string | undefined {
  const scale = 4;
  const side = size * scale;
  const pixels = new Uint8ClampedArray(side * side * 4).fill(255);
  for (const [, x, y, run] of path.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let py = +y * scale; py < (+y + 1) * scale; py++) {
      for (let px = +x * scale; px < (+x + +run) * scale; px++) {
        pixels.fill(0, (py * side + px) * 4, (py * side + px) * 4 + 3);
      }
    }
  }
  return jsQR(pixels, side, side)?.data;
}

describe('qrCode', () => {
  it.each(LINKS.map((l) => l.url))('encodes exactly %s', (url) => {
    expect(decode(qrCode(url))).toBe(url);
  });
});

describe('time', () => {
  it('reads the Jira offset without a colon', () => {
    expect(parseTime('2026-12-22T18:36:04.000+0100')).toBe(Date.UTC(2026, 11, 22, 17, 36, 4));
  });

  it('treats an absent or invalid date as unknown', () => {
    expect([null, undefined, 'starting'].map(parseTime)).toEqual([null, null, null]);
  });

  it('formats the time between two instants', () => {
    expect(formatDuration(0, 1_570_000)).toBe('26 min 10 s');
    expect(formatDuration(0, 3_720_000)).toBe('1 h 2 min');
    expect(formatDuration(1, 0)).toBeNull();
    expect(formatDuration(null, 0)).toBeNull();
  });
});

describe('Links', () => {
  type Body = object | null;

  /** Answers the four reads; null is a 404. */
  async function render(bodies: { links: Body; receipt: Body; selfie: Body; info: Body }) {
    TestBed.configureTestingModule({
      imports: [Links],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(Links);
    fixture.detectChanges();
    const answer = (url: string, body: Body) =>
      http
        .expectOne(url)
        .flush(body, body ? undefined : { status: 404, statusText: 'Not Found' });
    answer('/v1/talk-links', bodies.links);
    answer('/run/receipt.json', bodies.receipt);
    answer('/run/selfie.json', bodies.selfie);
    answer('/actuator/info', bodies.info);
    await fixture.whenStable();
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      all: (id: string) => [...el.querySelectorAll(`[data-testid="${id}"]`)],
      text: (id: string) => el.querySelector(`[data-testid="${id}"]`)?.textContent?.trim(),
    };
  }

  const FULL = {
    links: LINKS,
    receipt: RECEIPT,
    selfie: { file: 'selfie.jpg', takenAt: '2026-12-22T18:40:00.000+0100' },
    info: { live: { since: '2026-12-22T18:02:14Z' } },
  };

  it('shows the links in order, the photo and the receipt', async () => {
    const page = await render(FULL);
    expect(page.all('link-title').map((e) => e.textContent)).toEqual(LINKS.map((l) => l.title));
    expect(page.all('link-url').map((e) => e.getAttribute('href'))).toEqual(LINKS.map((l) => l.url));
    expect(page.all('photo')[0].getAttribute('src')).toBe('/run/selfie.jpg');
    expect(page.text('receipt-duration')).toBe('26 min 10 s');
    expect(page.text('receipt-tests-front')).toBe('7 / 8');
    expect(page.text('receipt-diff')).toBe('+1200 −15');
  });

  it('keeps the photo and the receipt when the links fail', async () => {
    const page = await render({ ...FULL, links: null });
    expect(page.all('links-error').length).toBe(1);
    expect(page.all('photo').length).toBe(1);
    expect(page.all('receipt').length).toBe(1);
  });

  it('keeps the links when everything else is missing', async () => {
    const page = await render({ links: LINKS, receipt: null, selfie: null, info: null });
    expect(page.all('talk-link').length).toBe(2);
    expect(page.all('links-error').length).toBe(0);
    expect(page.all('photo').length).toBe(0);
    expect(page.all('receipt-missing').length).toBe(1);
  });

  it('hides a photo whose image cannot be loaded', async () => {
    const page = await render(FULL);
    page.all('photo')[0].dispatchEvent(new Event('error'));
    page.fixture.detectChanges();
    expect(page.all('photo').length).toBe(0);
  });
});
