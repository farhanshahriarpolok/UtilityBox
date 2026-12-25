import QRCode from 'qrcode';

export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export const MAX_QR_INPUT_LENGTH = 2000;
export const QR_SIZES = [192, 256, 384, 512] as const;
export type QrSize = (typeof QR_SIZES)[number];

export interface QrGenerateOptions {
  text: string;
  size: number;
  errorCorrectionLevel: QrErrorCorrectionLevel;
  foregroundColor: string;
  backgroundColor: string;
}

export interface QrGenerateResult {
  pngDataUrl: string;
  svgString: string;
}

export function validateQrInput(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) {
    return 'Please enter text or a URL to generate a QR code.';
  }
  if (trimmed.length > MAX_QR_INPUT_LENGTH) {
    return `Input exceeds the ${MAX_QR_INPUT_LENGTH.toLocaleString()} character limit for reliable QR scanning.`;
  }
  return null;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!match?.[1] || !match[2] || !match[3]) {
    return null;
  }
  return {
    r: parseInt(match[1], 16),
    g: parseInt(match[2], 16),
    b: parseInt(match[3], 16),
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const channels = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  const [lr = 0, lg = 0, lb = 0] = channels;
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) {
    return 21;
  }
  const lumA = relativeLuminance(rgbA.r, rgbA.g, rgbA.b);
  const lumB = relativeLuminance(rgbB.r, rgbB.g, rgbB.b);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}

export async function generateQrCode(
  options: QrGenerateOptions,
): Promise<QrGenerateResult> {
  const validationError = validateQrInput(options.text);
  if (validationError) {
    throw new Error(validationError);
  }

  const trimmed = options.text.trim();
  const qrOptions = {
    width: options.size,
    margin: 2,
    errorCorrectionLevel: options.errorCorrectionLevel,
    color: {
      dark: options.foregroundColor,
      light: options.backgroundColor,
    },
  } as const;

  const [pngDataUrl, svgString] = await Promise.all([
    QRCode.toDataURL(trimmed, qrOptions),
    QRCode.toString(trimmed, { ...qrOptions, type: 'svg' }),
  ]);

  if (!pngDataUrl || !svgString) {
    throw new Error('QR code generation failed.');
  }

  return { pngDataUrl, svgString };
}
