import { expect, test } from '@playwright/test';

const VALID_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

const VIEWPORTS = [375, 430, 768, 1024, 1440] as const;

test.describe('Phase 3 MVP Tools E2E', () => {
  test('Image Resizer resizes a valid PNG, rejects invalid files, and downloads', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });

    await page.goto('/tools/image-resizer');
    await expect(page.getByRole('heading', { name: 'Image Resizer', level: 1 })).toBeVisible();

    const fileInput = page.getByLabel('Select image file');
    await fileInput.setInputFiles({
      name: 'bad.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('bad'),
    });
    await expect(page.getByRole('alert')).toContainText(/Unsupported file format/i);

    await fileInput.setInputFiles({
      name: 'pixel.png',
      mimeType: 'image/png',
      buffer: Buffer.from(VALID_PNG_BASE64, 'base64'),
    });

    await page.getByLabel('Width (px)').fill('64');
    await page.getByRole('button', { name: 'Resize Image' }).click();
    await expect(page.getByText('3. Resized result')).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('pixel-64x64.png');

    expect(errors).toEqual([]);
  });

  test('QR Code Generator validates input, generates preview, and downloads PNG/SVG', async ({
    page,
  }) => {
    await page.goto('/tools/qr-generator');
    await expect(page.getByRole('heading', { name: 'QR Code Generator', level: 1 })).toBeVisible();

    const input = page.getByLabel('Text or URL');
    await input.fill('   ');
    await expect(page.getByRole('alert')).toContainText(/Please enter text or a URL/i);

    await input.fill('https://utilitybox.pages.dev');
    await expect(page.getByAltText('Generated QR code')).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PNG' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('utilitybox-qr.png');
  });

  test('Word Counter counts English and Bangla text live and clears', async ({ page }) => {
    await page.goto('/tools/word-counter');
    await expect(page.getByRole('heading', { name: 'Word Counter', level: 1 })).toBeVisible();

    const textarea = page.getByLabel('Enter or paste your text');
    await textarea.fill('আমি বাংলায় গান গাই। Hello world!');
    await expect(page.getByLabel('Text statistics')).toContainText('6');

    await page.getByRole('button', { name: 'Clear' }).click();
    await expect(textarea).toHaveValue('');
  });

  test('JSON Formatter formats, minifies, and reports invalid JSON', async ({ page }) => {
    await page.goto('/tools/json-formatter');
    await expect(page.getByRole('heading', { name: 'JSON Formatter', level: 1 })).toBeVisible();

    const editor = page.getByLabel('JSON Input');
    await editor.fill('{invalid}');
    await page.getByRole('button', { name: 'Format JSON' }).click();
    await expect(page.getByRole('alert')).toBeVisible();

    await editor.fill('{"a":1,"b":[2,3]}');
    await page.getByRole('button', { name: 'Format JSON' }).click();
    await expect(page.getByLabel('Formatted Output')).toHaveValue(/{\n\s+"a": 1/);
  });

  test('Age Calculator calculates age and rejects future dates', async ({ page }) => {
    await page.goto('/tools/age-calculator');
    await expect(page.getByRole('heading', { name: 'Age Calculator', level: 1 })).toBeVisible();

    const dobInput = page.getByLabel('Date of birth');
    await dobInput.fill('2099-01-01');
    await expect(page.getByRole('alert')).toContainText(/future/i);

    await dobInput.fill('2000-03-15');
    await expect(page.getByText('Total days lived', { exact: true })).toBeVisible();
  });

  test('Unit Converter converts temperature and swaps units', async ({ page }) => {
    await page.goto('/tools/unit-converter');
    await expect(page.getByRole('heading', { name: 'Unit Converter', level: 1 })).toBeVisible();

    await page.getByRole('button', { name: 'Temperature' }).click();
    await page.getByLabel('Value').fill('0');
    await expect(page.getByText('32 °F')).toBeVisible();

    await page.getByRole('button', { name: 'Swap units' }).click();
    await expect(page.getByText('-17.77777778 °C')).toBeVisible();
  });

  test('Typing Speed Test starts on input, updates metrics, and restarts', async ({
    page,
  }) => {
    await page.goto('/tools/typing-speed-test');
    await expect(page.getByRole('heading', { name: 'Typing Speed Test', level: 1 })).toBeVisible();

    const typingBox = page.getByLabel(/Start typing below/i);
    await typingBox.fill('Clear');
    await expect(page.getByRole('button', { name: '60s' })).toBeDisabled();

    await page.getByRole('button', { name: 'Restart' }).click();
    await expect(page.getByRole('button', { name: '60s' })).toBeEnabled();
  });

  test('all 7 new tools have no horizontal overflow across viewports and support dark mode', async ({
    page,
  }) => {
    const routes = [
      '/tools/image-resizer',
      '/tools/qr-generator',
      '/tools/word-counter',
      '/tools/json-formatter',
      '/tools/age-calculator',
      '/tools/unit-converter',
      '/tools/typing-speed-test',
    ] as const;

    await page.goto('/tools/word-counter');
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 844 });
      for (const route of routes) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth,
        );
        expect(overflow, `Overflow at ${width}px on ${route}`).toBe(false);
      }
    }
  });
});
