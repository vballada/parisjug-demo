import { Page, expect, test } from '@playwright/test';

/** The example of GET /v1/talk-links in api/openapi.yaml. */
const LINKS = [
  {
    id: '1b6f0c1e-3a52-4d7e-9c41-5f0a8e2d7b01',
    title: 'OpenSpec documentation',
    url: 'https://github.com/Fission-AI/OpenSpec',
  },
  {
    id: '1b6f0c1e-3a52-4d7e-9c41-5f0a8e2d7b02',
    title: 'The demo repository',
    url: 'https://github.com/vballada/parisjug-demo',
  },
  {
    id: '1b6f0c1e-3a52-4d7e-9c41-5f0a8e2d7b03',
    title: 'The slides',
    url: 'https://vballada.github.io/parisjug-slides/',
  },
];

/** The fields written by scripts/make_receipt.py. */
const RECEIPT = {
  epic: 'APP-249',
  jiraKeys: ['APP-249', 'APP-252', 'APP-253'],
  startedAt: '2026-12-22T18:36:04.000+0100',
  builtAt: '2026-12-22T18:00:00Z',
  commit: 'abc1234',
  pullRequests: [31, 32, 33],
  runUrl: 'https://github.com/vballada/parisjug-demo/actions/runs/1',
  tests: { back: { passed: 9, total: 9 }, front: { passed: 7, total: 8 } },
  tasks: { done: 20, total: 21 },
  diff: { files: 30, insertions: 1200, deletions: 15 },
};

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

test.use({ timezoneId: 'Europe/Paris' });

test.beforeEach(async ({ page }) => {
  await page.route('**/v1/talk-links', (route) => route.fulfill({ json: LINKS }));
  await page.route('**/run/receipt.json', (route) => route.fulfill({ json: RECEIPT }));
  await page.route('**/run/selfie.json', (route) =>
    route.fulfill({ json: { file: 'selfie.png', takenAt: '2026-12-22T18:40:00.000+0100' } }),
  );
  await page.route('**/run/selfie.png', (route) =>
    route.fulfill({ contentType: 'image/png', body: PNG }),
  );
  await page.route('**/actuator/info', (route) =>
    route.fulfill({ json: { live: { since: '2026-12-22T18:02:14Z' } } }),
  );
});

async function expectPhoto(page: Page) {
  await expect(page.getByTestId('photo')).toBeVisible();
  await expect(page.getByTestId('photo')).toHaveJSProperty('naturalWidth', 1);
}

test('The sidebar opens the links page', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-260' });

  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Links' }).click();

  await expect(page).toHaveURL('/links');
  await expect(page.getByRole('heading', { name: 'Links', exact: true })).toBeVisible();
});

test('Each link shows its title, URL and QR code', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-257' });

  await page.goto('/links');

  const links = page.getByTestId('talk-link');
  await expect(links).toHaveCount(LINKS.length);
  for (const [i, { title, url }] of LINKS.entries()) {
    const link = links.nth(i);
    await expect(link.getByTestId('link-title')).toHaveText(title);
    await expect(link.getByTestId('link-url')).toHaveText(url);
    await expect(link.getByTestId('link-url')).toHaveAttribute('href', url);

    const qr = link.getByTestId('link-qr');
    await expect(qr).toBeVisible();
    await expect(qr).toHaveAttribute('aria-label', `QR code of ${url}`);
    await expect(qr).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(qr.locator('path')).toHaveCSS('fill', 'rgb(0, 0, 0)');
    expect((await qr.boundingBox())!.width).toBeGreaterThanOrEqual(250);
  }
});

test('Links that cannot be loaded are announced', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-259' });
  await page.route('**/v1/talk-links', (route) => route.fulfill({ status: 500 }));

  await page.goto('/links');

  await expect(page.getByTestId('links-error')).toHaveText('The links cannot be loaded.');
  await expectPhoto(page);
  await expect(page.getByTestId('receipt')).toBeVisible();
});

test('The photo and the receipt are shown', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-258' });

  await page.goto('/links');

  await expectPhoto(page);
  await expect(page.getByTestId('receipt-started')).toHaveText('22 Dec 2026, 18:36:04');
  await expect(page.getByTestId('receipt-live')).toHaveText('22 Dec 2026, 19:02:14');
  await expect(page.getByTestId('receipt-duration')).toHaveText('26 min 10 s');
  await expect(page.getByTestId('receipt-tests-back')).toHaveText('9 / 9');
  await expect(page.getByTestId('receipt-tests-front')).toHaveText('7 / 8');
  await expect(page.getByTestId('receipt-tasks')).toHaveText('20 / 21');
  await expect(page.getByTestId('receipt-diff')).toHaveText('+1200 −15');
  await expect(page.getByTestId('receipt-commit')).toHaveText('abc1234');
});

test('A missing photo and receipt leave the links visible', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-256' });
  await page.route('**/run/*', (route) => route.fulfill({ status: 404 }));

  await page.goto('/links');

  await expect(page.getByTestId('receipt-missing')).toHaveText('No receipt yet.');
  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  await expect(page.getByTestId('photo')).toHaveCount(0);
  await expect(page.getByTestId('receipt')).toHaveCount(0);
});

test('Missing receipt values are shown as unknown', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-261' });
  await page.route('**/run/receipt.json', (route) =>
    route.fulfill({
      json: { ...RECEIPT, startedAt: null, tests: { back: null, front: null }, diff: null },
    }),
  );
  await page.route('**/actuator/info', (route) =>
    route.fulfill({ json: { live: { since: 'starting' } } }),
  );

  await page.goto('/links');

  for (const id of ['started', 'live', 'duration', 'tests-back', 'tests-front', 'diff']) {
    await expect(page.getByTestId(`receipt-${id}`)).toHaveText('unknown');
  }
  await expect(page.getByTestId('receipt-tasks')).toHaveText('20 / 21');
  await expect(page.getByTestId('receipt-commit')).toHaveText('abc1234');
});
