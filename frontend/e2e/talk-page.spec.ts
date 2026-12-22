import { Page, expect, test } from '@playwright/test';

// The first link is the TalkLink example of api/openapi.yaml; the second one is there to check the order.
const EXAMPLE = {
  id: '3b0c5f1e-7a42-4d6b-9c58-1f2e3d4c5b6a',
  label: 'OpenSpec documentation',
  url: 'https://github.com/Fission-AI/OpenSpec',
  qrCode:
    'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5IDkiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoOXY5SDB6Ii8+PHBhdGggZD0iTTEgMWgzdjNIMXpNNSAxaDN2M0g1ek0xIDVoM3YzSDF6Ii8+PC9zdmc+',
};
const LINKS = [
  EXAMPLE,
  {
    ...EXAMPLE,
    id: '8d1f7c02-54be-4a3d-8e0b-6a9c2b7d4e15',
    label: 'A demo repository',
    url: 'https://github.com/example/demo',
  },
];

// The fields that scripts/make_receipt.py writes.
const RECEIPT = {
  epic: 'APP-130',
  jiraKeys: ['APP-130', 'APP-131', 'APP-132'],
  startedAt: '2026-12-22T15:59:45.000+0100',
  builtAt: '2026-12-22T15:15:00Z',
  commit: 'abc1234',
  pullRequests: [41, 42, 43],
  runUrl: 'https://github.com/example/demo/actions/runs/1',
  tests: { back: { passed: 9, total: 9 }, front: { passed: 8, total: 8 } },
  tasks: { done: 18, total: 18 },
  diff: { files: 30, insertions: 900, deletions: 12 },
};

const PIXEL = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

// A projected screen, in the time zone of the talk.
test.use({ viewport: { width: 1920, height: 1080 }, timezoneId: 'Europe/Paris' });

async function stub(page: Page, path: string, json: unknown): Promise<void> {
  await page.route(`**${path}`, (route) => route.fulfill({ json }));
}

// By default the links are available, and there is no photo and no receipt.
test.beforeEach(async ({ page }) => {
  await stub(page, '/v1/talk-links', LINKS);
  await stub(page, '/actuator/info', { live: { since: '2026-12-22T15:20:00Z' } });
  await page.route('**/run/*', (route) => route.fulfill({ status: 404 }));
});

test('Talk page lists the links', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-134' });

  await page.goto('/');
  await page.getByRole('link', { name: 'Talk links' }).click();

  await expect(page).toHaveURL('/links');
  await expect(page.getByRole('heading', { name: 'Talk links' })).toBeVisible();
  await expect(page.getByTestId('talk-link-label')).toHaveText(LINKS.map((link) => link.label));
  await expect(page.getByTestId('talk-link-url')).toHaveText(LINKS.map((link) => link.url));
  await expect(page.getByTestId('talk-link-qr-code')).toHaveCount(LINKS.length);
  for (const [i, link] of LINKS.entries()) {
    await expect(page.getByTestId('talk-link-url').nth(i)).toHaveAttribute('href', link.url);
    await expect(page.getByTestId('talk-link-qr-code').nth(i)).toHaveAttribute('src', link.qrCode);
  }
});

test('QR codes are large on a white background', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-135' });

  await page.goto('/links');

  const qrCodes = page.getByTestId('talk-link-qr-code');
  await expect(qrCodes).toHaveCount(LINKS.length);
  for (const qrCode of await qrCodes.all()) {
    await expect(qrCode).toBeVisible();
    await expect(qrCode).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    const box = await qrCode.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(240);
    expect(box?.height).toBeGreaterThanOrEqual(240);
  }
});

test('Talk page shows the photo', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-137' });
  await stub(page, '/run/selfie.json', {
    file: 'selfie.png',
    takenAt: '2026-12-22T16:05:00.000+0100',
  });
  await page.route('**/run/selfie.png', (route) =>
    route.fulfill({ contentType: 'image/png', body: PIXEL }),
  );

  await page.goto('/links');

  const photo = page.getByTestId('talk-photo');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', '/run/selfie.png');
  await expect(photo).toHaveJSProperty('naturalWidth', 1);
});

test('Talk page shows the run receipt', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-138' });
  await stub(page, '/run/receipt.json', RECEIPT);

  await page.goto('/links');

  await expect(page.getByTestId('receipt-jira-keys')).toHaveText('APP-130, APP-131, APP-132');
  await expect(page.getByTestId('receipt-started')).toHaveText('22 Dec 2026, 15:59');
  await expect(page.getByTestId('receipt-live')).toHaveText('22 Dec 2026, 16:20');
  await expect(page.getByTestId('receipt-commit')).toHaveText('abc1234');
  await expect(page.getByTestId('receipt-pull-requests')).toHaveText('#41, #42, #43');
  await expect(page.getByTestId('receipt-tests-back')).toHaveText('9 / 9 passed');
  await expect(page.getByTestId('receipt-tests-front')).toHaveText('8 / 8 passed');
  await expect(page.getByTestId('receipt-tasks')).toHaveText('18 / 18 done');
  await expect(page.getByTestId('receipt-diff')).toHaveText('30 files, +900 −12');
});

test('Talk page without a photo or a receipt', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-139' });
  const missing = ['/run/selfie.json', '/run/receipt.json'].map((path) =>
    page.waitForResponse(`**${path}`),
  );

  await page.goto('/links');
  await Promise.all(missing);

  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  await expect(page.getByTestId('talk-photo')).toHaveCount(0);
  await expect(page.getByTestId('receipt')).toHaveCount(0);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('Talk page says when the links cannot be loaded', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-140' });
  await page.route('**/v1/talk-links', (route) => route.fulfill({ status: 500 }));

  await page.goto('/links');

  await expect(page.getByTestId('talk-links-error')).toContainText('The links cannot be loaded');
  await expect(page.getByTestId('talk-link')).toHaveCount(0);
});
