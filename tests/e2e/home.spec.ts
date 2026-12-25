import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
] as const;

test.describe('UtilityBox Phase 1 E2E', () => {
  test('home page, header navigation, tools search/filter, tool placeholder, and not found', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    // 1. Home page renders
    await page.goto('/');
    await expect(page).toHaveTitle(/UtilityBox/);
    await expect(
      page.getByRole('heading', {
        name: /Everyday utility tools, fast and right in your browser/i,
      }),
    ).toBeVisible();

    // 2. Header navigation works
    const mainNav = page.getByRole('navigation', { name: 'Main navigation' });
    await expect(mainNav).toBeVisible();
    await mainNav.getByRole('link', { name: 'All Tools' }).click();
    await expect(page).toHaveURL(/\/tools$/);

    // 3. All Tools page displays the 8 tools
    await expect(page.getByRole('heading', { name: 'All Tools' })).toBeVisible();
    await expect(page.getByText('Showing 8 tools')).toBeVisible();

    // 4. Search returns matching tools
    const searchBox = page.getByRole('searchbox', {
      name: 'Filter tools by name or description',
    });
    await searchBox.fill('JSON');
    await expect(page.getByText('Showing 1 tool')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'JSON Formatter' })).toBeVisible();

    // Empty state & clear filters
    await searchBox.fill('no-such-tool-xyz');
    await expect(page.getByRole('heading', { name: 'No matching tools found' })).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).last().click();
    await expect(page.getByText('Showing 8 tools')).toBeVisible();

    // 5. Category filtering works
    await page.getByRole('button', { name: 'Image Tools' }).click();
    await expect(page.getByText('Showing 2 tools')).toBeVisible();

    // 6. Tool cards navigate to their tool pages
    await page.getByRole('link', { name: /Image Resizer/i }).click();
    await expect(page).toHaveURL(/\/tools\/image-resizer$/);
    await expect(page.getByRole('heading', { name: 'Image Resizer', level: 1 })).toBeVisible();
    await expect(page.getByText('Available', { exact: true }).first()).toBeVisible();

    // 9. Unknown routes show Not Found
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible();
    await page.goto('/tools/unknown-tool');
    await expect(page.getByRole('heading', { name: 'Page Not Found' })).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test('theme toggle persists across page reloads', async ({ page }) => {
    await page.goto('/');

    const toDark = page.getByRole('button', { name: 'Switch to dark theme' });
    await toDark.click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();
  });

  test('mobile navigation works at 375px viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
    await expect(menuButton).toBeVisible();
    await menuButton.click();

    const mobileNav = page.getByRole('navigation', { name: 'Mobile navigation' });
    await expect(mobileNav).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(mobileNav).toBeHidden();
    await expect(menuButton).toBeFocused();

    await menuButton.click();
    await expect(mobileNav).toBeVisible();
    await mobileNav.getByRole('link', { name: 'Categories' }).click();

    await expect(page).toHaveURL(/\/categories$/);
    await expect(
      page.getByRole('heading', { name: 'Categories', level: 1 }),
    ).toBeVisible();
  });

  test('category filter supports browser back and forward history', async ({ page }) => {
    await page.goto('/tools');

    await page.getByRole('button', { name: 'Image Tools' }).click();
    await expect(page).toHaveURL(/\/tools\?category=image$/);
    await expect(page.getByText('Showing 2 tools')).toBeVisible();

    await page.getByRole('button', { name: 'Developer Tools' }).click();
    await expect(page).toHaveURL(/\/tools\?category=developer$/);
    await expect(page.getByText('Showing 1 tool')).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/tools\?category=image$/);
    await expect(page.getByText('Showing 2 tools')).toBeVisible();

    await page.goForward();
    await expect(page).toHaveURL(/\/tools\?category=developer$/);
    await expect(page.getByText('Showing 1 tool')).toBeVisible();
  });

  for (const vp of VIEWPORTS) {
    test(`no horizontal overflow at ${vp.name} (${vp.width}px)`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ['/', '/tools', '/categories']) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `Overflow detected at ${vp.width}px on ${route}`).toBe(false);
      }
    });
  }
});
