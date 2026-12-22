import { Locator, Page, expect, test } from '@playwright/test';
import jsQR from 'jsqr';

// The example of GET /v1/talk-links in api/openapi.yaml.
const LINKS = [
  { label: 'OpenSpec documentation', url: 'https://github.com/Fission-AI/OpenSpec', position: 1 },
  { label: 'The demo repository', url: 'https://github.com/vballada/parisjug-demo', position: 2 },
  { label: 'The slides', url: 'https://vballada.github.io/parisjug-slides/', position: 3 },
];
// As written by scripts/make_receipt.py and scripts/fetch_selfie.py.
const RECEIPT = {
  epic: 'APP-171',
  jiraKeys: ['APP-171', 'APP-175'],
  startedAt: '2026-12-22T16:44:24.123+0100',
  builtAt: '2026-12-22T16:20:00Z',
  commit: 'abc1234',
  pullRequests: [1, 2, 3],
  runUrl: 'https://github.com/vballada/parisjug-demo/actions/runs/1',
  tests: { back: { passed: 7, total: 8 }, front: { passed: 11, total: 12 } },
  tasks: { done: 18, total: 20 },
  diff: { files: 40, insertions: 1200, deletions: 10 },
};
const SELFIE = { file: 'selfie.jpg', takenAt: '2026-12-22T16:50:00.000+0100' };
const PHOTO = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
  <rect width="1200" height="800" fill="#456"/><circle cx="600" cy="400" r="200" fill="#fc6"/></svg>`;

test.use({ timezoneId: 'Europe/Paris', viewport: { width: 1280, height: 720 } });

test.beforeEach(async ({ page }) => {
  await page.route('**/v1/talk-links', (route) => route.fulfill({ json: LINKS }));
  await page.route('**/run/receipt.json', (route) => route.fulfill({ json: RECEIPT }));
  await page.route('**/run/selfie.json', (route) => route.fulfill({ json: SELFIE }));
  await page.route('**/run/selfie.jpg', (route) => route.fulfill({ contentType: 'image/svg+xml', body: PHOTO }));
  await page.route('**/actuator/info', (route) =>
    route.fulfill({ json: { deploy: { commit: 'abc1234' }, live: { since: '2026-12-22T16:26:34.123Z' } } }),
  );
});

/** The pixels of an element as they are rendered on screen. */
async function pixels(page: Page, element: Locator) {
  const png = (await element.screenshot()).toString('base64');
  const image = await page.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(img, 0, 0);
    return { width: img.width, height: img.height, data: [...context.getImageData(0, 0, img.width, img.height).data] };
  }, png);
  return { ...image, data: Uint8ClampedArray.from(image.data) };
}

async function expectPhoto(page: Page) {
  const photo = page.getByTestId('talk-photo');
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
}

test('The sidebar opens the talk page', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-176' });

  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: 'Links' }).click();

  await expect(page).toHaveURL('/links');
  await expect(page.getByTestId('talk-page-title')).toHaveText('Links of the talk');
});

test('The links are listed in order', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-178' });

  await page.goto('/links');

  await expect(page.getByTestId('talk-link-label')).toHaveText(LINKS.map((link) => link.label));
  const urls = page.getByTestId('talk-link-url');
  await expect(urls).toHaveText(LINKS.map((link) => link.url));
  for (const [i, link] of LINKS.entries()) await expect(urls.nth(i)).toHaveAttribute('href', link.url);
});

test('Each QR code encodes the URL of its link', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-180' });

  await page.goto('/links');

  const links = page.getByTestId('talk-link');
  await expect(links).toHaveCount(LINKS.length);
  for (const [i, link] of LINKS.entries()) {
    const { data, width, height } = await pixels(page, links.nth(i).getByTestId('qr-code'));
    expect(jsQR(data, width, height)?.data).toBe(link.url);
  }
});

test('The QR codes are readable when projected', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-181' });

  await page.goto('/links');

  const codes = page.getByTestId('qr-code');
  await expect(codes).toHaveCount(LINKS.length);
  for (const code of await codes.all()) {
    expect((await code.boundingBox())!.width).toBeGreaterThanOrEqual(240);

    const { data, width, height } = await pixels(page, code);
    // Dark on white only: an inverted code is not decoded.
    const qr = jsQR(data, width, height, { inversionAttempts: 'dontInvert' });
    expect(qr).not.toBeNull();
    const { topLeftCorner: from, bottomRightCorner: to } = qr!.location;
    const module = (to.x - from.x) / (17 + 4 * qr!.version);
    // Quiet zone: 4 modules on each side (1 px of tolerance), all white.
    const margin = 4 * module - 1;
    expect(Math.min(from.x, from.y, width - to.x, height - to.y)).toBeGreaterThanOrEqual(margin);
    let notWhite = 0;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const inside = x > from.x - 2 && x < to.x + 2 && y > from.y - 2 && y < to.y + 2;
        const i = 4 * (y * width + x);
        if (!inside && Math.min(data[i], data[i + 1], data[i + 2]) < 250) notWhite++;
      }
    }
    expect(notWhite).toBe(0);
  }
});

test('The photo is displayed', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-182' });

  await page.goto('/links');

  await expectPhoto(page);
});

test('No photo was taken', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-183' });
  await page.route('**/run/selfie.json', (route) => route.fulfill({ status: 404 }));

  const answered = page.waitForResponse('**/run/selfie.json');
  await page.goto('/links');
  await answered;

  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
  await expect(page.getByTestId('receipt')).toBeVisible();
  await expect(page.locator('img')).toHaveCount(0);
});

test('The receipt shows how the page was shipped', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-184' });

  await page.goto('/links');

  await expect(page.getByTestId('receipt-epic')).toHaveText('APP-171');
  await expect(page.getByTestId('receipt-started')).toHaveText('22 Dec 2026, 16:44:24');
  await expect(page.getByTestId('receipt-live')).toHaveText('22 Dec 2026, 17:26:34');
  await expect(page.getByTestId('receipt-duration')).toHaveText('42 min 10 s');
  await expect(page.getByTestId('receipt-commit')).toHaveText('abc1234');
  await expect(page.getByTestId('receipt-tests-back')).toHaveText('7 / 8');
  await expect(page.getByTestId('receipt-tests-front')).toHaveText('11 / 12');
  await expect(page.getByTestId('receipt-tasks')).toHaveText('18 / 20');
  await expect(page.getByTestId('receipt-run')).toHaveAttribute('href', RECEIPT.runUrl);
});

test('The live time is not known yet', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-185' });
  await page.route('**/actuator/info', (route) => route.fulfill({ json: { live: { since: 'starting' } } }));

  const answered = page.waitForResponse('**/actuator/info');
  await page.goto('/links');
  await answered;

  await expect(page.getByTestId('receipt-live')).toHaveText('not available');
  await expect(page.getByTestId('receipt-duration')).toHaveText('not available');
  await expect(page.getByTestId('receipt-epic')).toHaveText('APP-171');
  await expect(page.getByTestId('receipt-started')).toHaveText('22 Dec 2026, 16:44:24');
  await expect(page.getByTestId('receipt-commit')).toHaveText('abc1234');
  await expect(page.getByTestId('receipt-tests-back')).toHaveText('7 / 8');
  await expect(page.getByTestId('receipt-tests-front')).toHaveText('11 / 12');
  await expect(page.getByTestId('receipt-tasks')).toHaveText('18 / 20');
});

test('The receipt is not available yet', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-190' });
  await page.route('**/run/receipt.json', (route) => route.fulfill({ status: 404 }));

  await page.goto('/links');

  await expect(page.getByTestId('receipt-missing')).toHaveText('The receipt is not available yet.');
  await expect(page.getByTestId('talk-link')).toHaveCount(LINKS.length);
});

test('The links cannot be loaded', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-191' });
  await page.route('**/v1/talk-links', (route) => route.fulfill({ status: 500 }));

  await page.goto('/links');

  await expect(page.getByTestId('links-error')).toHaveText('The links cannot be loaded.');
  await expectPhoto(page);
  await expect(page.getByTestId('receipt')).toBeVisible();
});
