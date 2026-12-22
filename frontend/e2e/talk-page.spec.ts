import { expect, Locator, Page, test } from '@playwright/test';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

// The three links of the Epic, in the shape of the TalkLink example of api/openapi.yaml.
const LINKS = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { label: 'The demo repository', url: 'https://github.com/vballada/parisjug-demo', position: 2 },
  { label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/', position: 3 },
];

// The fields scripts/make_receipt.py writes.
const RECEIPT = {
  epic: 'APP-1',
  jiraKeys: ['APP-1', 'APP-2', 'APP-3'],
  startedAt: '2027-01-12T19:05:00.000+0100',
  builtAt: '2027-01-12T18:40:00Z',
  commit: 'abc1234',
  pullRequests: [7, 8, 9],
  runUrl: 'https://github.com/vballada/parisjug-demo/actions/runs/42',
  tests: { back: { passed: 5, total: 6 }, front: { passed: 11, total: 12 } },
  tasks: { done: 20, total: 20 },
  diff: { files: 12, insertions: 340, deletions: 4 },
};

const PHOTO = { width: 40, height: 30 };

test.beforeEach(async ({ page }) => {
  await page.route('**/v1/talk-links', (route) => route.fulfill({ json: LINKS }));
  await page.route('**/run/receipt.json', (route) => route.fulfill({ json: RECEIPT }));
  await page.route('**/run/selfie.json', (route) =>
    route.fulfill({ json: { file: 'selfie.png', takenAt: '2027-01-12T19:20:00.000+0100' } }),
  );
  await page.route('**/run/selfie.png', (route) =>
    route.fulfill({ contentType: 'image/png', body: PNG.sync.write(new PNG(PHOTO)) }),
  );
  await page.route('**/actuator/info', (route) =>
    route.fulfill({ json: { live: { since: '2027-01-12T18:42:10Z' } } }),
  );
});

/** What a camera sees: the pixels of the QR code as rendered, and what a scan of them gives. */
async function scan(qrCode: Locator) {
  const image = PNG.sync.read(await qrCode.screenshot());
  const result = jsQR(new Uint8ClampedArray(image.data), image.width, image.height);
  return { image, result };
}

async function expectNoError(page: Page) {
  await expect(page.getByRole('alert')).toHaveCount(0);
}

test('Sidebar opens the talk page', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-223' });

  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Main navigation' })
    .getByRole('link', { name: 'Talk' })
    .click();

  await expect(page).toHaveURL('/links');
  await expect(page.getByRole('heading', { level: 1, name: 'Talk' })).toBeVisible();
});

test('Talk page lists the links in order', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-224' });

  await page.goto('/links');

  await expect(page.getByTestId('talk-link-label')).toHaveText(LINKS.map((link) => link.label));
  const links = page.getByTestId('talk-link');
  await expect(links).toHaveCount(LINKS.length);
  for (const [i, link] of LINKS.entries()) {
    await expect(links.nth(i)).toBeVisible();
    await expect(links.nth(i)).toHaveAttribute('href', link.url);
  }
});

test('Each QR code encodes exactly the URL of its link', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-225' });

  await page.goto('/links');

  const links = page.getByTestId('talk-link');
  await expect(links).toHaveCount(LINKS.length);
  for (const [i, link] of LINKS.entries()) {
    const { result } = await scan(links.nth(i).getByTestId('qr-code'));
    expect(result?.data).toBe(link.url);
  }
});

test('QR codes are large and high contrast when projected', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-226' });

  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/links');

  const qrCodes = page.getByTestId('qr-code');
  await expect(qrCodes).toHaveCount(LINKS.length);
  for (const qrCode of await qrCodes.all()) {
    expect((await qrCode.boundingBox())!.width).toBeGreaterThanOrEqual(400);

    const { image, result } = await scan(qrCode);
    const colours = new Set<string>();
    let [left, top, right, bottom] = [image.width, image.height, -1, -1];
    for (let y = 0; y < image.height; y++) {
      for (let x = 0; x < image.width; x++) {
        const rgb = image.data
          .subarray((y * image.width + x) * 4)
          .subarray(0, 3)
          .join();
        colours.add(rgb);
        if (rgb !== '255,255,255') {
          [left, right] = [Math.min(left, x), Math.max(right, x)];
          [top, bottom] = [Math.min(top, y), Math.max(bottom, y)];
        }
      }
    }
    expect([...colours].sort()).toEqual(['0,0,0', '255,255,255']);

    const module = (right - left + 1) / (17 + 4 * result!.version);
    const margin = Math.min(left, top, image.width - 1 - right, image.height - 1 - bottom);
    // One pixel of tolerance: module edges are rounded to whole pixels.
    expect(margin + 1).toBeGreaterThanOrEqual(4 * module);
  }
});

test('Talk page says when the links cannot be loaded', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-228' });
  await page.route('**/v1/talk-links', (route) => route.fulfill({ status: 500 }));

  await page.goto('/links');

  await expect(page.getByRole('alert')).toHaveText('The links cannot be loaded.');
  await expect(page.getByTestId('photo')).toBeVisible();
  await expect(page.getByTestId('receipt')).toBeVisible();
});

test('Talk page shows the photo', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-229' });

  await page.goto('/links');

  const photo = page.getByTestId('photo');
  await expect(photo).toBeVisible();
  await expect(photo).toHaveAttribute('src', '/run/selfie.png');
  await expect(photo).toHaveJSProperty('naturalWidth', PHOTO.width);
});

test('Talk page without a photo', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-231' });
  await page.route('**/run/selfie.json', (route) => route.fulfill({ status: 404 }));

  const missing = page.waitForResponse('**/run/selfie.json');
  await page.goto('/links');
  await missing;

  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  await expect(page.getByTestId('receipt')).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
  await expectNoError(page);
});

test('Talk page shows the run receipt', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-232' });

  await page.goto('/links');

  await expect(page.getByTestId('receipt')).toBeVisible();
  await expect(page.getByTestId('receipt-epic')).toHaveText('APP-1');
  await expect(page.getByTestId('receipt-stories')).toHaveText('APP-2, APP-3');
  await expect(page.getByTestId('receipt-started')).toHaveText('12 Jan 2027, 19:05');
  await expect(page.getByTestId('receipt-live')).toHaveText('12 Jan 2027, 19:42');
  await expect(page.getByTestId('receipt-tests-back')).toHaveText('5 / 6 passed');
  await expect(page.getByTestId('receipt-tests-front')).toHaveText('11 / 12 passed');
  await expect(page.getByTestId('receipt-pull-requests').getByRole('link')).toHaveText([
    '#7',
    '#8',
    '#9',
  ]);
  await expect(page.getByTestId('receipt-commit')).toHaveText('abc1234');
  await expect(page.getByTestId('receipt-run')).toHaveAttribute('href', RECEIPT.runUrl);
});

test('Talk page without a run receipt', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-233' });
  await page.route('**/run/receipt.json', (route) => route.fulfill({ status: 404 }));

  const missing = page.waitForResponse('**/run/receipt.json');
  await page.goto('/links');
  await missing;

  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  await expect(page.getByTestId('photo')).toBeVisible();
  await expect(page.getByTestId('receipt')).toHaveCount(0);
  await expectNoError(page);
});

// Not an OpenSpec scenario: no test_key.
test('The talk page fits a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/links');

  await expect(page.getByTestId('receipt')).toBeVisible();
  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
