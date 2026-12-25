import { expect, test } from '@playwright/test';

// Deterministic 1x1 valid PNG (67 bytes)
const VALID_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const VIEWPORTS = [
  { name: 'mobile-375', width: 375, height: 812 },
  { name: 'mobile-430', width: 430, height: 932 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'desktop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
] as const;

test.describe('Image Compressor E2E', () => {
  test('loads route, rejects invalid file, compresses valid PNG, and downloads output', async ({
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

    await page.goto('/tools/image-compressor');
    await expect(page).toHaveTitle(/Image Compressor — UtilityBox/);
    await expect(
      page.getByRole('heading', { name: 'Image Compressor', level: 1 }),
    ).toBeVisible();
    await expect(page.getByText('Available', { exact: true }).first()).toBeVisible();

    const fileInput = page.getByLabel('Select image file');

    // Invalid file rejection
    await fileInput.setInputFiles({
      name: 'invalid.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('not an image'),
    });
    await expect(page.getByRole('alert')).toContainText(/Unsupported file format/i);

    // Valid PNG upload
    await fileInput.setInputFiles({
      name: 'pixel.png',
      mimeType: 'image/png',
      buffer: Buffer.from(VALID_PNG_BASE64, 'base64'),
    });
    await expect(page.getByText('pixel.png')).toBeVisible();

    // Switch to JPEG and check transparency warning
    await page.getByRole('button', { name: 'JPEG' }).click();
    await expect(page.getByText(/Transparency will be flattened/i)).toBeVisible();

    // Compress and verify result UI
    await page.getByRole('button', { name: 'Compress Image' }).click();
    await expect(page.getByText('3. Compression result')).toBeVisible();
    await expect(page.getByAltText('Original uploaded preview')).toBeVisible();
    await expect(page.getByAltText('Compressed output preview')).toBeVisible();

    // Download produces a file
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download JPEG' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('pixel-compressed.jpg');

    expect(consoleErrors).toEqual([]);
  });

  test('supports dark mode and has no horizontal overflow across viewports', async ({
    page,
  }) => {
    await page.goto('/tools/image-compressor');
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `Overflow at ${vp.width}px`).toBe(false);
    }
  });
});
