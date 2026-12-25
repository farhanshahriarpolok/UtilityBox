import {
  getOutputFormatOption,
  JPEG_FLATTEN_BACKGROUND,
  MAX_IMAGE_PIXELS,
  MAX_MEGAPIXELS,
} from '@/features/tools/image-compressor/constants';
import {
  decodeImageFile,
  validateImageFile,
} from '@/features/tools/image-compressor/engine';
import {
  ImageCompressionError,
  type SupportedImageMime,
} from '@/features/tools/image-compressor/types';

export const MAX_DIMENSION_PX = 10000;

export interface ImageResizeOptions {
  width: number;
  height: number;
  outputFormat: SupportedImageMime;
  quality?: number;
}

export interface ImageResizeResult {
  blob: Blob;
  objectUrl: string;
  outputFormat: SupportedImageMime;
  outputFilename: string;
  originalWidth: number;
  originalHeight: number;
  outputWidth: number;
  outputHeight: number;
  originalSize: number;
  outputSize: number;
  isUpscaled: boolean;
}

export function calculateAspectHeight(
  targetWidth: number,
  originalWidth: number,
  originalHeight: number,
): number {
  if (originalWidth <= 0 || originalHeight <= 0 || targetWidth <= 0) {
    return 1;
  }
  return Math.max(1, Math.round((targetWidth * originalHeight) / originalWidth));
}

export function calculateAspectWidth(
  targetHeight: number,
  originalWidth: number,
  originalHeight: number,
): number {
  if (originalWidth <= 0 || originalHeight <= 0 || targetHeight <= 0) {
    return 1;
  }
  return Math.max(1, Math.round((targetHeight * originalWidth) / originalHeight));
}

export function validateTargetDimensions(width: number, height: number): void {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1
  ) {
    throw new ImageCompressionError(
      'DIMENSIONS_TOO_LARGE',
      'Width and height must be positive whole numbers.',
    );
  }

  if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
    throw new ImageCompressionError(
      'DIMENSIONS_TOO_LARGE',
      `Width and height cannot exceed ${MAX_DIMENSION_PX.toLocaleString()} pixels.`,
    );
  }

  if (width * height > MAX_IMAGE_PIXELS) {
    throw new ImageCompressionError(
      'DIMENSIONS_TOO_LARGE',
      `Target dimensions (${width}x${height}) exceed the ${MAX_MEGAPIXELS} megapixel limit.`,
    );
  }
}

export function buildResizedFilename(
  originalName: string,
  width: number,
  height: number,
  outputFormat: SupportedImageMime,
): string {
  const { extension } = getOutputFormatOption(outputFormat);
  const base = originalName.trim().replace(/\.[^.]+$/, '') || 'image';
  return `${base}-${width}x${height}.${extension}`;
}

export async function resizeImage(
  file: File,
  options: ImageResizeOptions,
  signal?: AbortSignal,
): Promise<ImageResizeResult> {
  validateTargetDimensions(options.width, options.height);
  await validateImageFile(file, signal);
  const decoded = await decodeImageFile(file, signal);

  try {
    if (signal?.aborted) {
      throw new ImageCompressionError('ABORTED', 'Image resizing was cancelled.');
    }

    const formatOption = getOutputFormatOption(options.outputFormat);
    const qualityParam = formatOption.supportsQuality
      ? Math.min(1, Math.max(0.1, (options.quality ?? 90) / 100))
      : undefined;

    let blob: Blob | null = null;

    if (
      typeof OffscreenCanvas !== 'undefined' &&
      typeof OffscreenCanvas.prototype.convertToBlob === 'function'
    ) {
      const offscreen = new OffscreenCanvas(options.width, options.height);
      const ctx = offscreen.getContext('2d');
      if (!ctx) {
        throw new ImageCompressionError(
          'ENCODE_FAILED',
          'Browser canvas context could not be initialized.',
        );
      }
      try {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (options.outputFormat === 'image/jpeg') {
          ctx.fillStyle = JPEG_FLATTEN_BACKGROUND;
          ctx.fillRect(0, 0, options.width, options.height);
        }
        ctx.drawImage(decoded.source, 0, 0, options.width, options.height);
        blob = await offscreen.convertToBlob({
          type: options.outputFormat,
          ...(qualityParam !== undefined ? { quality: qualityParam } : {}),
        });
      } finally {
        offscreen.width = 0;
        offscreen.height = 0;
      }
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = options.width;
      canvas.height = options.height;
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
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (options.outputFormat === 'image/jpeg') {
          ctx.fillStyle = JPEG_FLATTEN_BACKGROUND;
          ctx.fillRect(0, 0, options.width, options.height);
        }
        ctx.drawImage(decoded.source, 0, 0, options.width, options.height);
        blob = await new Promise<Blob | null>((resolve) => {
          canvas.toBlob((res) => resolve(res), options.outputFormat, qualityParam);
        });
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    }

    if (signal?.aborted) {
      throw new ImageCompressionError('ABORTED', 'Image resizing was cancelled.');
    }

    if (!blob || blob.size <= 0 || (blob.type && blob.type !== options.outputFormat)) {
      throw new ImageCompressionError(
        'ENCODE_FAILED',
        `Browser could not encode the resized image as ${formatOption.label}.`,
      );
    }

    return {
      blob,
      objectUrl: URL.createObjectURL(blob),
      outputFormat: options.outputFormat,
      outputFilename: buildResizedFilename(
        file.name,
        options.width,
        options.height,
        options.outputFormat,
      ),
      originalWidth: decoded.width,
      originalHeight: decoded.height,
      outputWidth: options.width,
      outputHeight: options.height,
      originalSize: file.size,
      outputSize: blob.size,
      isUpscaled: options.width > decoded.width || options.height > decoded.height,
    };
  } catch (error) {
    if (error instanceof ImageCompressionError) {
      throw error;
    }
    throw new ImageCompressionError(
      'ENCODE_FAILED',
      'An unexpected error occurred while resizing the image.',
    );
  } finally {
    decoded.cleanup();
  }
}
