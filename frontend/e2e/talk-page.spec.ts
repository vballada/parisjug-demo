import { Page, expect, test } from '@playwright/test';
import { renderSVG } from 'uqr';

// The example of GET /v1/talk-links in api/openapi.yaml.
const LINKS = [
  { id: '0b7d8f1e-3c52-4a69-9e14-5d2f6a708191', label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec' },
  { id: '1c8e9a2f-4d63-4b7a-8f25-6e3a7b8192a2', label: 'The demo repository', url: 'https://github.com/vballada/parisjug-demo' },
  { id: '2d9fab30-5e74-4c8b-9a36-7f4b8c92a3b3', label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/' },
];

// The shape written by scripts/make_receipt.py.
const RECEIPT = {
  epic: 'APP-1',
  jiraKeys: ['APP-1', 'APP-2', 'APP-3'],
  startedAt: '2027-01-12T19:00:00.000+0100',
  builtAt: '2027-01-12T18:10:00Z',
  commit: 'abc1234',
  pullRequests: [1, 2, 3],
  runUrl: 'https://github.com/example/demo/actions/runs/42',
  tests: { back: { passed: 5, total: 5 }, front: { passed: 7, total: 7 } },
  tasks: { done: 20, total: 20 },
  diff: { files: 24, insertions: 812, deletions: 9 },
};

const PHOTO = '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1200"><rect width="1600" height="1200"/></svg>';

const stub = (page: Page, path: string, json: unknown) =>
  page.route(`**${path}`, (route) => route.fulfill({ json }));

test.beforeEach(async ({ page }) => {
  await stub(page, '/v1/talk-links', LINKS);
  await page.route('**/run/*', (route) => route.fulfill({ status: 404 }));
  await stub(page, '/actuator/info', { live: { since: '2027-01-12T18:12:04Z' } });
});

test('The sidebar opens the links of the talk', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-300' });

  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Links' }).click();

  await expect(page).toHaveURL('/links');
  const links = page.getByTestId('talk-link');
  await expect(links).toHaveText(LINKS.map((link) => link.label));
  for (const [i, link] of LINKS.entries()) await expect(links.nth(i)).toHaveAttribute('href', link.url);
});

test('The page says when the links cannot be loaded', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-303' });
  await page.route('**/v1/talk-links', (route) => route.fulfill({ status: 500 }));

  await page.goto('/links');

  await expect(page.getByRole('alert')).toContainText('The links cannot be loaded');
  await expect(page.getByTestId('talk-link')).toHaveCount(0);
});

test('Each link has a QR code of its URL', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-299' });
  await page.setViewportSize({ width: 1920, height: 1080 });

  await page.goto('/links');

  const codes = page.getByTestId('talk-link-qr');
  await expect(codes).toHaveCount(LINKS.length);
  for (const [i, link] of LINKS.entries()) {
    const expected = `data:image/svg+xml,${encodeURIComponent(renderSVG(link.url, { border: 4 }))}`;
    await expect(codes.nth(i)).toHaveAttribute('src', expected);
    await expect(codes.nth(i)).toHaveJSProperty('complete', true);
    expect(await codes.nth(i).evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    expect((await codes.nth(i).boundingBox())!.width).toBeGreaterThanOrEqual(300);
  }
});

test('The photo of the talk is shown', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-302' });
  await stub(page, '/run/selfie.json', { file: 'selfie.svg', takenAt: '2027-01-12T18:05:00Z' });
  await page.route('**/run/selfie.svg', (route) => route.fulfill({ contentType: 'image/svg+xml', body: PHOTO }));

  await page.goto('/links');

  const photo = page.getByTestId('talk-photo');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', '/run/selfie.svg');
  await expect(photo).toHaveJSProperty('naturalWidth', 1600);
});

test('The receipt shows the time to live and the facts of the run', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-297' });
  await stub(page, '/run/receipt.json', RECEIPT);

  await page.goto('/links');

  await expect(page.getByTestId('time-to-live')).toHaveText('12 min 04 s');
  const facts = page.getByTestId('run-facts');
  await expect(facts.getByRole('term')).toHaveText([
    'Back-end tests passed', 'Front-end tests passed', 'Tasks done', 'Pull requests', 'Size of the change', 'Commit', 'CI run',
  ]);
  await expect(facts.getByRole('definition')).toHaveText([
    '5 / 5', '7 / 7', '20 / 20', '#1, #2, #3', '24 files, +812 −9', 'abc1234', 'Open the run',
  ]);
  await expect(facts.getByRole('link')).toHaveAttribute('href', RECEIPT.runUrl);
});

test('A missing fact is left out of the receipt', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-301' });
  await stub(page, '/run/receipt.json', {
    ...RECEIPT, startedAt: null, runUrl: null, diff: null, tests: { ...RECEIPT.tests, front: null },
  });

  await page.goto('/links');

  await expect(page.getByTestId('run-facts').getByRole('term')).toHaveText([
    'Back-end tests passed', 'Tasks done', 'Pull requests', 'Commit',
  ]);
  await expect(page.getByTestId('time-to-live')).toHaveCount(0);
});

test('Without photo or receipt the links are still shown', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-298' });
  const missing = ['/run/selfie.json', '/run/receipt.json'].map((path) => page.waitForResponse(`**${path}`));

  await page.goto('/links');
  await Promise.all(missing);

  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  await expect(page.getByTestId('talk-photo')).toHaveCount(0);
  await expect(page.getByTestId('run-receipt')).toHaveCount(0);
});
