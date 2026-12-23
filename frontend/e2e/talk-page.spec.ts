import { expect, test } from '@playwright/test';
import { renderSVG } from 'uqr';

// The example of GET /v1/talk-links in api/openapi.yaml.
const LINKS = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec' },
  { label: 'The demo repository', url: 'https://github.com/vballada/parisjug-demo' },
  { label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/' },
];
// The fields scripts/make_receipt.py writes.
const RECEIPT = {
  epic: 'APP-1',
  jiraKeys: ['APP-1'],
  startedAt: '2027-01-12T19:30:00.000+0100',
  builtAt: '2027-01-12T18:41:00Z',
  commit: 'abc1234',
  pullRequests: [1, 2, 3],
  runUrl: 'https://github.com/example/demo/actions/runs/42',
  tests: { back: { passed: 5, total: 5 }, front: { passed: 7, total: 7 } },
  tasks: { done: 20, total: 20 },
  diff: { files: 24, insertions: 812, deletions: 9 },
};
const PHOTO = '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600"/></svg>';

// By default the links are there, and neither the photo nor the receipt.
test.beforeEach(async ({ page }) => {
  await page.route('**/v1/talk-links', (route) => route.fulfill({ json: LINKS }));
  await page.route('**/run/**', (route) => route.fulfill({ status: 404 }));
  await page.route('**/actuator/info', (route) =>
    route.fulfill({ json: { live: { since: '2027-01-12T18:42:04Z' } } }),
  );
});

test('The sidebar opens the links page', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-317' });

  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Links' }).click();

  await expect(page).toHaveURL('/links');
  await expect(page.getByRole('heading', { level: 1, name: 'Links' })).toBeVisible();
});

test('Each link has its QR code', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-316' });

  await page.goto('/links');

  const cards = page.getByTestId('talk-link');
  await expect(cards).toHaveCount(LINKS.length);
  for (const [i, { label, url }] of LINKS.entries()) {
    const card = cards.nth(i);
    await expect(card.getByRole('link', { name: label })).toHaveAttribute('href', url);

    const code = card.getByRole('img', { name: `QR code of ${url}` });
    const svg = renderSVG(url, { ecc: 'M', border: 4 });
    await expect(code).toHaveAttribute('src', `data:image/svg+xml,${encodeURIComponent(svg)}`);
    expect((await code.boundingBox())?.width).toBeGreaterThanOrEqual(240);
  }
});

test('The page says that the links cannot be loaded', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-321' });
  await page.route('**/v1/talk-links', (route) => route.fulfill({ status: 500 }));

  await page.goto('/links');

  await expect(page.getByTestId('links-error')).toContainText('The links cannot be loaded');
});

test('The photo is displayed', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-320' });
  await page.route('**/run/selfie.json', (route) =>
    route.fulfill({ json: { file: 'selfie.svg', takenAt: '2027-01-12T19:42:10.000+0100' } }),
  );
  await page.route('**/run/selfie.svg', (route) =>
    route.fulfill({ contentType: 'image/svg+xml', body: PHOTO }),
  );

  await page.goto('/links');

  const photo = page.getByTestId('photo');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', '/run/selfie.svg');
  await expect(photo).toHaveJSProperty('naturalWidth', 800);
});

test('The receipt shows the time to production', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-319' });
  await page.route('**/run/receipt.json', (route) => route.fulfill({ json: RECEIPT }));

  await page.goto('/links');

  await expect(page.getByTestId('time-to-production')).toHaveText('12 min 04 s');
  const receipt = page.getByTestId('receipt');
  await expect(receipt.getByRole('term')).toHaveText([
    'Back-end tests passed',
    'Front-end tests passed',
    'Tasks done',
    'Lines changed',
    'Pull requests',
  ]);
  await expect(receipt.getByRole('definition')).toHaveText([
    '5 / 5',
    '7 / 7',
    '20 / 20',
    '+812 −9',
    '#1, #2, #3',
  ]);
});

test('A missing photo and receipt are left out', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-318' });
  const answered = ['selfie', 'receipt'].map((name) => page.waitForResponse(`**/run/${name}.json`));

  await page.goto('/links');
  await Promise.all(answered);

  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  await expect(page.getByTestId('photo')).toHaveCount(0);
  await expect(page.getByTestId('receipt')).toHaveCount(0);
});
