import {
  getOutputFormatOption,
  JPEG_FLATTEN_BACKGROUND,
  MAX_IMAGE_PIXELS,
  MAX_INPUT_BYTES,
  MAX_MEGAPIXELS,
  SUPPORTED_INPUT_MIMES,
} from '@/features/tools/image-compressor/constants';
import {
  ImageCompressionError,
  type ImageCompressionOptions,
  type ImageCompressionResult,
  type SupportedImageMime,
} from '@/features/tools/image-compressor/types';

function assertNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new ImageCompressionError('ABORTED', 'Image processing was cancelled.');
  }
}

export function detectImageMimeFromBytes(bytes: Uint8Array): SupportedImageMime | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return 'image/jpeg';
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png';
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return 'image/webp';
  }

  return null;
}

export async function validateImageFile(
  file: File,
  signal?: AbortSignal,
): Promise<SupportedImageMime> {
  assertNotAborted(signal);

  if (file.size <= 0) {
    throw new ImageCompressionError(
      'EMPTY_FILE',
      'The selected file is empty. Please choose a valid JPEG, PNG, or WebP image.',
    );
  }

  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageCompressionError(
      'FILE_TOO_LARGE',
      'This image exceeds the 20 MB maximum file size limit.',
    );
  }

  const normalizedType = file.type === 'image/jpg' ? 'image/jpeg' : file.type;
  if (normalizedType !== '' && !SUPPORTED_INPUT_MIMES.includes(normalizedType as SupportedImageMime)) {
    throw new ImageCompressionError(
      'UNSUPPORTED_TYPE',
      'Unsupported file format. Please select a JPEG, PNG, or WebP image.',
    );
  }

  let headerBuffer: ArrayBuffer;
  try {
    headerBuffer = await file.slice(0, 12).arrayBuffer();
  } catch {
    throw new ImageCompressionError(
      'DECODE_FAILED',
      'Unable to read the selected file.',
    );
  }

  assertNotAborted(signal);

  const detectedMime = detectImageMimeFromBytes(new Uint8Array(headerBuffer));
  if (!detectedMime || (normalizedType !== '' && detectedMime !== normalizedType)) {
    throw new ImageCompressionError(
      'UNSUPPORTED_TYPE',
      'The file content does not match a valid JPEG, PNG, or WebP image.',
    );
  }

  return detectedMime;
}

export function buildCompressedFilename(
  originalName: string,
  outputFormat: SupportedImageMime,
): string {
  const { extension } = getOutputFormatOption(outputFormat);
  const trimmed = originalName.trim();
  const base = trimmed.replace(/\.[^.]+$/, '') || 'image';
  return `${base}-compressed.${extension}`;
}

interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function decodeWithImageElement(
  file: File,
  signal?: AbortSignal,
): Promise<DecodedImage> {
  const tempUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(
          new ImageCompressionError(
            'DECODE_FAILED',
            'Unable to decode this image. The file may be corrupted.',
          ),
        );
      element.src = tempUrl;
    });

    assertNotAborted(signal);

    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => {
        img.src = '';
      },
    };
  } finally {
    URL.revokeObjectURL(tempUrl);
  }
}

export async function decodeImageFile(
  file: File,
  signal?: AbortSignal,
): Promise<DecodedImage> {
  assertNotAborted(signal);

  let decoded: DecodedImage;
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(file);
      assertNotAborted(signal);
      decoded = {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch (error) {
      if (error instanceof ImageCompressionError) {
        throw error;
      }
      throw new ImageCompressionError(
        'DECODE_FAILED',
        'Unable to decode this image. The file may be corrupted or unsupported.',
      );
    }
  } else {
    decoded = await decodeWithImageElement(file, signal);
  }

  const totalPixels = decoded.width * decoded.height;
  if (decoded.width <= 0 || decoded.height <= 0) {
    decoded.cleanup();
    throw new ImageCompressionError(
      'DECODE_FAILED',
      'Decoded image has invalid dimensions.',
    );
  }

  if (totalPixels > MAX_IMAGE_PIXELS) {
    decoded.cleanup();
    throw new ImageCompressionError(
      'DIMENSIONS_TOO_LARGE',
      `Image dimensions (${decoded.width}x${decoded.height}) exceed the ${MAX_MEGAPIXELS} megapixel limit.`,
    );
  }

  return decoded;
}

async function encodeCanvas(
  source: CanvasImageSource,
  width: number,
  height: number,
  options: ImageCompressionOptions,
): Promise<Blob> {
  const formatOption = getOutputFormatOption(options.outputFormat);
  const qualityParam = formatOption.supportsQuality
    ? Math.min(1, Math.max(0.1, options.quality / 100))
    : undefined;

  if (
    typeof OffscreenCanvas !== 'undefined' &&
    typeof OffscreenCanvas.prototype.convertToBlob === 'function'
  ) {
    const offscreen = new OffscreenCanvas(width, height);
    const ctx = offscreen.getContext('2d');
    if (!ctx) {
      throw new ImageCompressionError(
        'ENCODE_FAILED',
        'Browser canvas context could not be initialized.',
      );
    }
    try {
      if (options.outputFormat === 'image/jpeg') {
        ctx.fillStyle = options.backgroundColor ?? JPEG_FLATTEN_BACKGROUND;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(source, 0, 0, width, height);
      const blob = await offscreen.convertToBlob({
        type: options.outputFormat,
        ...(qualityParam !== undefined ? { quality: qualityParam } : {}),
      });
      if (!blob || blob.size <= 0 || (blob.type && blob.type !== options.outputFormat)) {
        throw new ImageCompressionError(
          'ENCODE_FAILED',
          `Browser could not encode the image as ${formatOption.label}.`,
        );
      }
      return blob;
    } finally {
      offscreen.width = 0;
      offscreen.height = 0;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    canvas.width = 0;
    canvas.height = 0;
    throw new ImageCompressionError(
      'ENCODE_FAILED',
      'Browser canvas context could not be initialized.',
    );
  }

  try {
    if (options.outputFormat === 'image/jpeg') {
      ctx.fillStyle = options.backgroundColor ?? JPEG_FLATTEN_BACKGROUND;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.drawImage(source, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob((result) => resolve(result), options.outputFormat, qualityParam);
    });

    if (!blob || blob.size <= 0 || (blob.type && blob.type !== options.outputFormat)) {
      throw new ImageCompressionError(
        'ENCODE_FAILED',
        `Browser could not encode the image as ${formatOption.label}.`,
      );
    }

    return blob;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function compressImage(
  file: File,
  options: ImageCompressionOptions,
  signal?: AbortSignal,
): Promise<ImageCompressionResult> {
  const inputMime = await validateImageFile(file, signal);
  const decoded = await decodeImageFile(file, signal);

  try {
    assertNotAborted(signal);
    const blob = await encodeCanvas(decoded.source, decoded.width, decoded.height, options);
    assertNotAborted(signal);

    return {
      blob,
      objectUrl: URL.createObjectURL(blob),
      inputMime,
      outputFormat: options.outputFormat,
      outputFilename: buildCompressedFilename(file.name, options.outputFormat),
      originalSize: file.size,
      compressedSize: blob.size,
      width: decoded.width,
      height: decoded.height,
      hadTransparencyFlattened:
        (inputMime === 'image/png' || inputMime === 'image/webp') &&
        options.outputFormat === 'image/jpeg',
    };
  } catch (error) {
    if (error instanceof ImageCompressionError) {
      throw error;
    }
    throw new ImageCompressionError(
      'ENCODE_FAILED',
      'An unexpected error occurred while compressing the image.',
    );
  } finally {
    decoded.cleanup();
  }
}
