// Screenshots of a page as projected and as on a phone, to look at before the pull request (see DESIGN.md).
// Usage: node e2e/look.mjs /path ['/v1/endpoint=<json>' ...]
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [path = '/', ...stubs] = process.argv.slice(2);
const base = process.env.E2E_BASE_URL ?? 'http://localhost:8080';
const minutesAgo = (n) => new Date(Date.now() - n * 60_000).toISOString();

// The files the CI produces: scripts/make_receipt.py and scripts/fetch_selfie.py.
const RECEIPT = {
  epic: 'APP-1',
  jiraKeys: ['APP-1', 'APP-2', 'APP-3'],
  startedAt: minutesAgo(12),
  builtAt: minutesAgo(2),
  commit: 'abc1234',
  pullRequests: [1, 2, 3],
  runUrl: 'https://github.com/example/demo/actions/runs/42',
  tests: { back: { passed: 5, total: 5 }, front: { passed: 7, total: 7 } },
  tasks: { done: 20, total: 20 },
  diff: { files: 24, insertions: 812, deletions: 9 },
};
const PHOTO = `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200" fill="#7a86a8"/><text x="800" y="620" font-size="90" text-anchor="middle" fill="#fff">Sample photo</text></svg>`;

const answers = {
  '/run/receipt.json': { json: RECEIPT },
  '/run/selfie.json': { json: { file: 'sample.svg', takenAt: minutesAgo(10) } },
  '/run/sample.svg': { contentType: 'image/svg+xml', body: PHOTO },
  '/actuator/info': { json: { live: { since: minutesAgo(0) } } },
};
for (const stub of stubs) {
  const cut = stub.indexOf('=');
  answers[stub.slice(0, cut)] = { json: JSON.parse(stub.slice(cut + 1)) };
}

const browser = await chromium.launch({ channel: process.env.CI ? undefined : 'chrome' });
mkdirSync('test-results', { recursive: true });
await Promise.all(
  Object.entries({ projector: [1920, 1080], phone: [390, 844] }).map(async ([name, [width, height]]) => {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    page.on('pageerror', (error) => console.log(`${name}: ${error.message}`));
    for (const [url, answer] of Object.entries(answers))
      await page.route((u) => u.pathname === url, (route) => route.fulfill(answer));
    await page.goto(base + path, { waitUntil: 'networkidle' });
    if (!(await page.locator('.page-head').isVisible())) {
      console.log(`${name}: no .page-head, so no Paris JUG bird: see DESIGN.md`);
      process.exitCode = 1;
    }
    const file = `test-results/look-${name}.png`;
    await page.screenshot({ path: file, fullPage: true });
    console.log(`${process.cwd()}/${file}`);
  }),
);
await browser.close();
