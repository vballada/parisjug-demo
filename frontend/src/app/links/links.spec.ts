import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Links } from './links';
import { AppInfo, RunReceipt, Selfie, TalkLink } from './talk-page.models';

// From the examples of api/openapi.yaml.
const LINKS: TalkLink[] = [
  { id: '3b8e1f0a-6c2d-4e5f-9a1b-0c2d3e4f5a61', title: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { id: '4c9f2a1b-7d3e-4f60-8b2c-1d3e4f5a6b72', title: 'The demo repository', url: 'https://github.com/vballada/parisjug-demo', position: 2 },
  { id: '5da03b2c-8e4f-4071-9c3d-2e4f5a6b7c83', title: 'The slides', url: 'https://vballada.github.io/parisjug-slides/', position: 3 },
];
const RECEIPT: RunReceipt = {
  epic: 'APP-60',
  jiraKeys: ['APP-60', 'APP-61', 'APP-62'],
  startedAt: '2027-01-12T19:05:12.000+0100',
  builtAt: '2027-01-12T18:41:30Z',
  commit: '3f9c2ab',
  pullRequests: [8, 9, 10],
  runUrl: 'https://github.com/vballada/parisjug-demo/actions/runs/123456789',
  tests: { back: { passed: 7, total: 7 }, front: { passed: 6, total: 6 } },
  tasks: { done: 31, total: 32 },
  diff: { files: 24, insertions: 812, deletions: 9 },
};
const SELFIE: Selfie = { file: 'selfie.jpg', takenAt: '2027-01-12T19:20:03.512+0100' };
const INFO: AppInfo = { live: { since: '2027-01-12T18:44:02.118Z' }, deploy: { commit: '3f9c2ab' } };

type Answer = { body: object } | { status: number };

describe('Links', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Links],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  async function render(answers: {
    links?: Answer;
    receipt?: Answer;
    selfie?: Answer;
    info?: Answer;
  } = {}) {
    const fixture = TestBed.createComponent(Links);
    fixture.detectChanges();
    const respond = (url: string, answer: Answer) => {
      const req = http.expectOne(url);
      if ('body' in answer) req.flush(answer.body);
      else req.flush(null, { status: answer.status, statusText: 'Error' });
    };
    respond('/v1/talk-links', answers.links ?? { body: LINKS });
    respond('/run/receipt.json', answers.receipt ?? { body: RECEIPT });
    respond('/run/selfie.json', answers.selfie ?? { body: SELFIE });
    respond('/actuator/info', answers.info ?? { body: INFO });
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  const all = (el: HTMLElement, id: string) => Array.from(el.querySelectorAll(`[data-testid="${id}"]`));
  const one = (el: HTMLElement, id: string) => el.querySelector(`[data-testid="${id}"]`);

  it('shows the links in the API order, each with its URL and QR code', async () => {
    const el = await render();
    expect(all(el, 'talk-link-title').map((e) => e.textContent?.trim())).toEqual(LINKS.map((l) => l.title));
    expect(all(el, 'talk-link-url').map((e) => e.getAttribute('href'))).toEqual(LINKS.map((l) => l.url));
    expect(all(el, 'talk-link-qr').map((e) => e.getAttribute('src'))).toEqual(
      LINKS.map((l) => `/v1/talk-links/${l.id}/qr-code`),
    );
  });

  it('shows the receipt fields', async () => {
    const el = await render();
    expect(one(el, 'receipt-epic')?.textContent).toContain('APP-60');
    expect(one(el, 'receipt-jira-keys')?.textContent).toContain('APP-60, APP-61, APP-62');
    expect(one(el, 'receipt-commit')?.textContent).toContain('3f9c2ab');
    expect(one(el, 'receipt-pull-requests')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('#8, #9, #10');
    expect(one(el, 'receipt-tests-back')?.textContent?.trim()).toBe('7 / 7');
    expect(one(el, 'receipt-tests-front')?.textContent?.trim()).toBe('6 / 6');
    expect(one(el, 'receipt-tasks')?.textContent?.trim()).toBe('31 / 32');
    expect(one(el, 'receipt-diff')?.textContent?.trim()).toBe('24 files, +812 −9');
    expect(one(el, 'receipt-run-url')?.querySelector('a')?.getAttribute('href')).toBe(RECEIPT.runUrl);
    expect(one(el, 'receipt-started-at')?.textContent).toContain('2027');
    expect(one(el, 'receipt-built-at')?.textContent).toContain('2027');
    expect(one(el, 'no-receipt')).toBeNull();
  });

  it('says there is no receipt yet when it is missing, and still shows the links', async () => {
    const el = await render({ receipt: { status: 404 } });
    expect(one(el, 'receipt')).toBeNull();
    expect(one(el, 'no-receipt')?.textContent).toContain('No receipt available yet');
    expect(all(el, 'talk-link-card').length).toBe(3);
  });

  it('shows the photo it names, and none when it is missing', async () => {
    let el = await render();
    expect(one(el, 'selfie-image')?.getAttribute('src')).toBe('/run/selfie.jpg');
    expect(one(el, 'selfie-taken-at')?.textContent).toContain('2027');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Links], providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    el = await render({ selfie: { status: 404 } });
    expect(one(el, 'selfie')).toBeNull();
    expect(all(el, 'talk-link-card').length).toBe(3);
  });

  it('shows live since when it is a date, nothing while "starting"', async () => {
    let el = await render();
    expect(one(el, 'live-since')?.textContent).toContain('2027');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Links], providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    el = await render({ info: { body: { live: { since: 'starting' } } } });
    expect(one(el, 'live-since')).toBeNull();
  });
});
