import type { OutputFormatOption, SupportedImageMime } from '@/features/tools/image-compressor/types';

export const MAX_INPUT_BYTES = 20 * 1024 * 1024;
export const MAX_MEGAPIXELS = 40;
export const MAX_IMAGE_PIXELS = MAX_MEGAPIXELS * 1_000_000;
export const DEFAULT_QUALITY = 82;
export const MIN_QUALITY = 10;
export const MAX_QUALITY = 100;
export const JPEG_FLATTEN_BACKGROUND = '#ffffff';

export const SUPPORTED_INPUT_MIMES: readonly SupportedImageMime[] = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const ACCEPTED_INPUT_ATTRIBUTE = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp';

export const OUTPUT_FORMAT_OPTIONS: readonly OutputFormatOption[] = [
  {
    mime: 'image/webp',
    label: 'WebP',
    extension: 'webp',
    supportsQuality: true,
    description: 'Modern lossy/lossless web format with strong compression and alpha transparency support.',
  },
  {
    mime: 'image/jpeg',
    label: 'JPEG',
    extension: 'jpg',
    supportsQuality: true,
    description: 'Widely compatible lossy format for photos; does not support transparency.',
  },
  {
    mime: 'image/png',
    label: 'PNG',
    extension: 'png',
    supportsQuality: false,
    description: 'Lossless format preserving sharp edges and transparency; quality slider does not apply.',
  },
] as const;

export function getOutputFormatOption(mime: SupportedImageMime): OutputFormatOption {
  const found = OUTPUT_FORMAT_OPTIONS.find((option) => option.mime === mime);
  if (!found) {
    return OUTPUT_FORMAT_OPTIONS[0]!;
  }
  return found;
}
