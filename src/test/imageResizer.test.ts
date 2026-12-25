import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildResizedFilename,
  calculateAspectHeight,
  calculateAspectWidth,
  resizeImage,
  validateTargetDimensions,
} from '@/features/tools/image-resizer/engine';

const PNG_HEADER = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

describe('image resizer engine', () => {
  const originalCreateImageBitmap = globalThis.createImageBitmap;
  const originalCreateObjectURL = URL.createObjectURL;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-resized-url');
  });

  afterEach(() => {
    globalThis.createImageBitmap = originalCreateImageBitmap;
    URL.createObjectURL = originalCreateObjectURL;
    vi.restoreAllMocks();
  });

  it('calculates proportional aspect ratio dimensions and validates bounds', () => {
    expect(calculateAspectHeight(960, 1920, 1080)).toBe(540);
    expect(calculateAspectWidth(540, 1920, 1080)).toBe(960);
    expect(buildResizedFilename('photo.jpg', 800, 600, 'image/webp')).toBe(
      'photo-800x600.webp',
    );

    expect(() => validateTargetDimensions(0, 100)).toThrow();
    expect(() => validateTargetDimensions(10001, 100)).toThrow();
    expect(() => validateTargetDimensions(8000, 6000)).toThrow();
  });

  it('resizes valid images, preserves PNG format, and flags upscaling', async () => {
    const file = new File([PNG_HEADER], 'icon.png', { type: 'image/png' });
    const close = vi.fn();
    globalThis.createImageBitmap = vi.fn(async () => ({
      width: 200,
      height: 100,
      close,
    })) as unknown as typeof createImageBitmap;

    const drawImage = vi.fn();
    const toBlobSpy = vi.fn((cb: BlobCallback, type?: string) => {
      cb(new Blob([new Uint8Array(120)], { type: type ?? 'image/png' }));
    });

    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ({
            imageSmoothingEnabled: false,
            imageSmoothingQuality: 'low',
            fillStyle: '',
            fillRect: vi.fn(),
            drawImage,
          }),
          toBlob: toBlobSpy,
        } as unknown as HTMLCanvasElement;
      }
      return document.createElementNS('http://www.w3.org/1999/xhtml', tagName);
    });

    const downscaled = await resizeImage(file, {
      width: 100,
      height: 50,
      outputFormat: 'image/png',
    });
    expect(downscaled.isUpscaled).toBe(false);
    expect(downscaled.outputFilename).toBe('icon-100x50.png');
    expect(close).toHaveBeenCalledTimes(1);

    const upscaled = await resizeImage(file, {
      width: 400,
      height: 200,
      outputFormat: 'image/webp',
    });
    expect(upscaled.isUpscaled).toBe(true);
    expect(upscaled.outputFormat).toBe('image/webp');
  });
});
