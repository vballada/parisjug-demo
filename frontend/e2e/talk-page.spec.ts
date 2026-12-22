import { Locator, Page, expect, test } from '@playwright/test';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

test.use({ timezoneId: 'Europe/Paris', locale: 'en-GB' });

const LINKS = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { label: 'Paris JUG', url: 'https://www.parisjug.org/?from=talk&lang=en', position: 2 },
];

const RECEIPT = {
  epic: 'APP-1',
  jiraKeys: ['APP-1', 'APP-2', 'APP-3'],
  startedAt: '2026-12-22T19:50:33.123+0100',
  builtAt: '2026-12-22T19:25:00Z',
  commit: 'abc1234',
  pullRequests: [1, 2, 3],
  runUrl: 'https://github.com/example/demo/actions/runs/42',
  tests: { back: { passed: 5, total: 5 }, front: { passed: 6, total: 7 } },
  tasks: { done: 18, total: 20 },
  diff: { files: 24, insertions: 812, deletions: 9 },
};

const IMAGE = PNG.sync.write(new PNG({ width: 40, height: 30 }));

/** Stubs every source of the page; a run file left out answers 404, as in a local run. */
async function stub(page: Page, run: { receipt?: object; selfie?: object } = {}) {
  await page.route('**/v1/talk-links', (route) => route.fulfill({ json: LINKS }));
  await page.route('**/actuator/info', (route) =>
    route.fulfill({ json: { live: { since: '2026-12-22T19:32:43.123Z' } } }),
  );
  await page.route('**/run/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === '/run/receipt.json' && run.receipt) return route.fulfill({ json: run.receipt });
    if (path === '/run/selfie.json' && run.selfie) return route.fulfill({ json: run.selfie });
    if (path === '/run/selfie.png' && run.selfie)
      return route.fulfill({ contentType: 'image/png', body: IMAGE });
    return route.fulfill({ status: 404 });
  });
}

/** What a phone reads from the QR code as displayed. */
async function scan(code: Locator) {
  const { data, width, height } = PNG.sync.read(await code.screenshot());
  return jsQR(new Uint8ClampedArray(data), width, height)?.data;
}

async function expectLinksWithCodes(page: Page) {
  const links = page.getByTestId('talk-link');
  const codes = page.getByTestId('talk-link-qr');
  await expect(links).toHaveText(LINKS.map((l) => l.label));
  await expect(codes).toHaveCount(LINKS.length);
  for (const [i, { url }] of LINKS.entries()) {
    await expect(links.nth(i)).toHaveAttribute('href', url);
    expect(await scan(codes.nth(i))).toBe(url);
    const box = await codes.nth(i).boundingBox();
    expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(320);
  }
}

test('Sidebar opens the links with their QR codes', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-274' });
  await stub(page);

  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Links' }).click();

  await expect(page).toHaveURL('/links');
  await expectLinksWithCodes(page);
});

test('Talk page shows the photo', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-275' });
  await stub(page, { selfie: { file: 'selfie.png', takenAt: '2026-12-22T19:55:00.000+0100' } });

  await page.goto('/links');

  const photo = page.getByTestId('talk-photo');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', '/run/selfie.png');
  await expect(photo).toHaveJSProperty('naturalWidth', 40);
});

test('Talk page shows the run receipt', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-272' });
  await stub(page, { receipt: RECEIPT });

  await page.goto('/links');

  await expect(page.getByTestId('receipt-epic')).toHaveText('APP-1');
  await expect(page.getByTestId('receipt-keys')).toHaveText('APP-1, APP-2, APP-3');
  await expect(page.getByTestId('receipt-started')).toHaveText('22 Dec 2026, 19:50:33');
  await expect(page.getByTestId('receipt-live')).toHaveText('22 Dec 2026, 20:32:43');
  await expect(page.getByTestId('receipt-duration')).toHaveText('42 min 10 s');
  await expect(page.getByTestId('receipt-tests-back')).toHaveText('5/5 passed');
  await expect(page.getByTestId('receipt-tests-front')).toHaveText('6/7 passed');
  await expect(page.getByTestId('receipt-tasks')).toHaveText('18/20 done');
  await expect(page.getByTestId('receipt-diff')).toHaveText('+812 −9 in 24 files');
  await expect(page.getByTestId('receipt-commit')).toHaveText('abc1234');
  await expect(page.getByTestId('receipt-run')).toHaveAttribute('href', RECEIPT.runUrl);
});

test('Talk page without photo or receipt still shows the links', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-273' });
  await stub(page);

  const selfieAnswer = page.waitForResponse('**/run/selfie.json');
  const receiptAnswer = page.waitForResponse('**/run/receipt.json');
  await page.goto('/links');
  await Promise.all([selfieAnswer, receiptAnswer]);

  await expectLinksWithCodes(page);
  await expect(page.getByTestId('talk-photo')).toHaveCount(0);
  await expect(page.getByTestId('receipt')).toHaveCount(0);
  const broken = await page
    .locator('img')
    .evaluateAll((imgs) => imgs.filter((img) => !(img as HTMLImageElement).naturalWidth).length);
  expect(broken).toBe(0);
});
