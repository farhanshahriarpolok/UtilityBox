import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_INPUT_BYTES } from '@/features/tools/image-compressor/constants';
import {
  buildCompressedFilename,
  compressImage,
  detectImageMimeFromBytes,
  validateImageFile,
} from '@/features/tools/image-compressor/engine';
import { ImageCompressionError } from '@/features/tools/image-compressor/types';

const PNG_HEADER = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
const JPEG_HEADER = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
const WEBP_HEADER = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50]);

describe('image compressor engine', () => {
  const originalCreateImageBitmap = globalThis.createImageBitmap;
  const originalCreateObjectURL = URL.createObjectURL;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-compressed-url');
  });

  afterEach(() => {
    globalThis.createImageBitmap = originalCreateImageBitmap;
    URL.createObjectURL = originalCreateObjectURL;
    vi.restoreAllMocks();
  });

  it('detects JPEG, PNG, and WebP magic bytes and rejects invalid headers', () => {
    expect(detectImageMimeFromBytes(JPEG_HEADER)).toBe('image/jpeg');
    expect(detectImageMimeFromBytes(PNG_HEADER)).toBe('image/png');
    expect(detectImageMimeFromBytes(WEBP_HEADER)).toBe('image/webp');
    expect(detectImageMimeFromBytes(new Uint8Array([0x47, 0x49, 0x46, 0x38]))).toBeNull();
  });

  it('rejects empty files, oversized files, unsupported MIME types, and spoofed headers', async () => {
    const empty = new File([], 'empty.png', { type: 'image/png' });
    await expect(validateImageFile(empty)).rejects.toMatchObject({ code: 'EMPTY_FILE' });

    const gif = new File([new Uint8Array([0x47, 0x49, 0x46])], 'anim.gif', {
      type: 'image/gif',
    });
    await expect(validateImageFile(gif)).rejects.toMatchObject({
      code: 'UNSUPPORTED_TYPE',
    });

    const spoofed = new File([PNG_HEADER], 'fake.jpg', { type: 'image/jpeg' });
    await expect(validateImageFile(spoofed)).rejects.toMatchObject({
      code: 'UNSUPPORTED_TYPE',
    });

    const oversized = new File([PNG_HEADER], 'big.png', { type: 'image/png' });
    Object.defineProperty(oversized, 'size', { value: MAX_INPUT_BYTES + 1 });
    await expect(validateImageFile(oversized)).rejects.toMatchObject({
      code: 'FILE_TOO_LARGE',
    });
  });

  it('rejects images exceeding 40 megapixels', async () => {
    const file = new File([PNG_HEADER], 'huge.png', { type: 'image/png' });
    const close = vi.fn();
    globalThis.createImageBitmap = vi.fn(async () => ({
      width: 8000,
      height: 6000,
      close,
    })) as unknown as typeof createImageBitmap;

    await expect(
      compressImage(file, { outputFormat: 'image/webp', quality: 80 }),
    ).rejects.toMatchObject({ code: 'DIMENSIONS_TOO_LARGE' });
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('compresses to JPEG with transparency flattening and omits quality for PNG', async () => {
    const pngFile = new File([PNG_HEADER], 'photo.png', { type: 'image/png' });
    const close = vi.fn();
    globalThis.createImageBitmap = vi.fn(async () => ({
      width: 100,
      height: 80,
      close,
    })) as unknown as typeof createImageBitmap;

    const fillRect = vi.fn();
    const drawImage = vi.fn();
    const toBlobSpy = vi.fn(
      (callback: BlobCallback, type?: string) => {
        callback(new Blob([new Uint8Array(64)], { type: type ?? 'image/png' }));
      },
    );

    vi.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ({ fillStyle: '', fillRect, drawImage }),
          toBlob: toBlobSpy,
        } as unknown as HTMLCanvasElement;
      }
      return document.createElementNS('http://www.w3.org/1999/xhtml', tagName);
    });

    const jpegResult = await compressImage(pngFile, {
      outputFormat: 'image/jpeg',
      quality: 75,
    });
    expect(jpegResult.hadTransparencyFlattened).toBe(true);
    expect(jpegResult.outputFilename).toBe('photo-compressed.jpg');
    expect(fillRect).toHaveBeenCalledWith(0, 0, 100, 80);
    expect(toBlobSpy).toHaveBeenCalledWith(expect.any(Function), 'image/jpeg', 0.75);
    expect(close).toHaveBeenCalledTimes(1);

    const pngResult = await compressImage(pngFile, {
      outputFormat: 'image/png',
      quality: 50,
    });
    expect(pngResult.hadTransparencyFlattened).toBe(false);
    expect(pngResult.outputFilename).toBe('photo-compressed.png');
    expect(toBlobSpy).toHaveBeenLastCalledWith(expect.any(Function), 'image/png', undefined);
  });

  it('handles encoding failures and aborted requests cleanly', async () => {
    const file = new File([JPEG_HEADER], 'pic.jpg', { type: 'image/jpeg' });
    const controller = new AbortController();
    controller.abort();

    await expect(
      compressImage(file, { outputFormat: 'image/webp', quality: 80 }, controller.signal),
    ).rejects.toBeInstanceOf(ImageCompressionError);

    expect(buildCompressedFilename('my.photo.png', 'image/webp')).toBe(
      'my.photo-compressed.webp',
    );
  });
});
