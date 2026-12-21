import { expect, Page, test } from '@playwright/test';

// Stubs built from the examples of api/openapi.yaml: the back end of this Epic is built on another
// branch, and /run/* only exists after a deploy.
const LINKS = [
  { id: '3b8e1f0a-6c2d-4e5f-9a1b-0c2d3e4f5a61', title: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { id: '4c9f2a1b-7d3e-4f60-8b2c-1d3e4f5a6b72', title: 'The demo repository', url: 'https://github.com/vballada/parisjug-demo', position: 2 },
  { id: '5da03b2c-8e4f-4071-9c3d-2e4f5a6b7c83', title: 'The slides', url: 'https://vballada.github.io/parisjug-slides/', position: 3 },
];
const QR_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 29 29"><rect width="29" height="29" fill="#fff"/><path d="M4 4h7v7h-7z" fill="#000"/></svg>';
const RECEIPT = {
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
const SELFIE = { file: 'selfie.jpg', takenAt: '2027-01-12T19:20:03.512+0100' };
const INFO = { live: { since: '2027-01-12T18:44:02.118Z' }, deploy: { commit: '3f9c2ab' } };
// 1x1 PNG, served as the photo.
const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

// The audience is in Paris: the expected times below are Paris times.
test.use({ timezoneId: 'Europe/Paris' });

test.beforeEach(async ({ page }) => {
  await page.route('**/v1/talk-links', (route) => route.fulfill({ json: LINKS }));
  await page.route('**/v1/talk-links/*/qr-code', (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: QR_SVG }),
  );
  await page.route('**/run/receipt.json', (route) => route.fulfill({ json: RECEIPT }));
  await page.route('**/run/selfie.json', (route) => route.fulfill({ json: SELFIE }));
  await page.route('**/run/selfie.jpg', (route) => route.fulfill({ contentType: 'image/png', body: PIXEL }));
  await page.route('**/actuator/info', (route) => route.fulfill({ json: INFO }));
});

function pageErrors(page: Page): Error[] {
  const errors: Error[] = [];
  page.on('pageerror', (e) => errors.push(e));
  return errors;
}

test('Sidebar opens the talk page', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-84' });

  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: 'Links' }).click();

  await expect(page).toHaveURL(/\/links$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Links' })).toBeVisible();
});

test('Talk page lists the links in order', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-85' });

  await page.goto('/links');

  await expect(page.getByTestId('talk-link-title')).toHaveText(LINKS.map((l) => l.title));
  const urls = page.getByTestId('talk-link-url');
  await expect(urls).toHaveText(LINKS.map((l) => l.url));
  for (const [i, link] of LINKS.entries()) {
    await expect(urls.nth(i)).toHaveAttribute('href', link.url);
  }
});

test('Each link shows its QR code', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-86' });

  await page.goto('/links');

  const cards = page.getByTestId('talk-link-card');
  await expect(cards).toHaveCount(LINKS.length);
  for (const [i, link] of LINKS.entries()) {
    const qr = cards.nth(i).getByTestId('talk-link-qr');
    await expect(qr).toBeVisible();
    await expect(qr).toHaveAttribute('src', `/v1/talk-links/${link.id}/qr-code`);
    await expect(qr).toHaveAttribute('alt', `QR code for ${link.title}`);
    // The image actually loaded.
    await expect.poll(() => qr.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
});

test('Photo shown when published', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-87' });

  await page.goto('/links');

  const photo = page.getByTestId('selfie-image');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', '/run/selfie.jpg');
  await expect(page.getByTestId('selfie-taken-at')).toHaveText('Taken 12 Jan 2027, 19:20');
});

test('No photo when none is published', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-88' });
  await page.route('**/run/selfie.json', (route) => route.fulfill({ status: 404 }));
  const errors = pageErrors(page);

  await page.goto('/links');

  await expect(page.getByTestId('talk-link-title')).toHaveText(LINKS.map((l) => l.title));
  await expect(page.getByTestId('selfie')).toHaveCount(0);
  await expect(page.getByText(/error/i)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Receipt shown when published', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-89' });

  await page.goto('/links');

  await expect(page.getByTestId('receipt-epic')).toHaveText('APP-60');
  await expect(page.getByTestId('receipt-jira-keys')).toHaveText('APP-60, APP-61, APP-62');
  await expect(page.getByTestId('receipt-commit')).toHaveText('3f9c2ab');
  await expect(page.getByTestId('receipt-pull-requests')).toHaveText('#8, #9, #10');
  await expect(page.getByTestId('receipt-tests-back')).toHaveText('7 / 7');
  await expect(page.getByTestId('receipt-tests-front')).toHaveText('6 / 6');
  await expect(page.getByTestId('receipt-tasks')).toHaveText('31 / 32');
  await expect(page.getByTestId('receipt-diff')).toHaveText('24 files, +812 −9');
  await expect(page.getByTestId('receipt-run-url').getByRole('link')).toHaveAttribute('href', RECEIPT.runUrl);
  await expect(page.getByTestId('receipt-started-at')).toHaveText('12 Jan 2027, 19:05');
  await expect(page.getByTestId('receipt-built-at')).toHaveText('12 Jan 2027, 19:41');
  await expect(page.getByTestId('no-receipt')).toHaveCount(0);
});

test('No receipt yet', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-90' });
  await page.route('**/run/receipt.json', (route) => route.fulfill({ status: 404 }));

  await page.goto('/links');

  await expect(page.getByTestId('no-receipt')).toHaveText('No receipt available yet.');
  await expect(page.getByTestId('receipt')).toHaveCount(0);
  await expect(page.getByTestId('talk-link-title')).toHaveText(LINKS.map((l) => l.title));
});

test('Live-since time shown', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-91' });

  await page.goto('/links');

  await expect(page.getByTestId('live-since')).toHaveText('Live since 12 Jan 2027, 19:44');
});
