import { expect, test } from '@playwright/test';

test('home page renders UtilityBox layout and primary navigation', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/UtilityBox/);
  await expect(page.getByRole('heading', { name: 'UtilityBox' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();

  await page.getByRole('link', { name: 'All Tools' }).first().click();
  await expect(page).toHaveURL(/\/tools$/);
  await expect(page.getByRole('heading', { name: 'All Tools' })).toBeVisible();
});
