import { expect, test } from '@playwright/test';

test('Banner shows the active messages', async ({ page }) => {
  test.info().annotations.push({ type: 'test_key', description: 'APP-46' });

  await page.goto('/');

  const banners = page.getByTestId('banner-message');
  await expect(banners.first()).toBeVisible();
  await expect(banners).toContainText(['Hello Paris JUG!']);
});

test('An unknown page shows the 404 page', async ({ page }) => {
  await page.goto('/this-page-does-not-exist');

  await expect(page.getByTestId('not-found')).toHaveText('404');
});
