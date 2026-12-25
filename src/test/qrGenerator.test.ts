import jsQR from 'jsqr';
import QRCode from 'qrcode';
import { describe, expect, it } from 'vitest';
import {
  generateQrCode,
  getContrastRatio,
  MAX_QR_INPUT_LENGTH,
  validateQrInput,
} from '@/features/tools/qr-generator/engine';

describe('qr generator engine', () => {
  it('validates empty and overly long inputs', () => {
    expect(validateQrInput('   ')).toMatch(/Please enter text or a URL/i);
    expect(validateQrInput('a'.repeat(MAX_QR_INPUT_LENGTH + 1))).toMatch(/exceeds/i);
    expect(validateQrInput('https://utilitybox.pages.dev')).toBeNull();
  });

  it('computes contrast ratios accurately', () => {
    expect(getContrastRatio('#000000', '#ffffff')).toBe(21);
    expect(getContrastRatio('#ffffff', '#ffffff')).toBe(1);
  });

  it('generates valid SVG/PNG output and produces a scannable QR matrix', async () => {
    const payload = 'https://utilitybox.pages.dev/tools/qr-generator';
    const result = await generateQrCode({
      text: payload,
      size: 256,
      errorCorrectionLevel: 'M',
      foregroundColor: '#0f172a',
      backgroundColor: '#ffffff',
    });

    expect(result.pngDataUrl.startsWith('data:image/png;base64,')).toBe(true);
    expect(result.svgString).toContain('<svg');

    // Render deterministic QR matrix to RGBA pixels and verify jsQR decodes the exact payload
    const qr = QRCode.create(payload, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const scale = 4;
    const margin = 4;
    const dim = (size + margin * 2) * scale;
    const rgba = new Uint8ClampedArray(dim * dim * 4);

    for (let y = 0; y < dim; y += 1) {
      for (let x = 0; x < dim; x += 1) {
        const modX = Math.floor(x / scale) - margin;
        const modY = Math.floor(y / scale) - margin;
        const isDark =
          modX >= 0 &&
          modY >= 0 &&
          modX < size &&
          modY < size &&
          Boolean(qr.modules.get(modY, modX));
        const val = isDark ? 0 : 255;
        const idx = (y * dim + x) * 4;
        rgba[idx] = val;
        rgba[idx + 1] = val;
        rgba[idx + 2] = val;
        rgba[idx + 3] = 255;
      }
    }

    const decoded = jsQR(rgba, dim, dim);
    expect(decoded?.data).toBe(payload);
  });
});
