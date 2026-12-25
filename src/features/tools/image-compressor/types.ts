export type SupportedImageMime = 'image/jpeg' | 'image/png' | 'image/webp';

export type ImageCompressionErrorCode =
  | 'EMPTY_FILE'
  | 'UNSUPPORTED_TYPE'
  | 'FILE_TOO_LARGE'
  | 'DECODE_FAILED'
  | 'DIMENSIONS_TOO_LARGE'
  | 'ENCODE_FAILED'
  | 'ABORTED';

export class ImageCompressionError extends Error {
  readonly code: ImageCompressionErrorCode;

  constructor(code: ImageCompressionErrorCode, message: string) {
    super(message);
    this.name = 'ImageCompressionError';
    this.code = code;
  }
}

export interface OutputFormatOption {
  mime: SupportedImageMime;
  label: string;
  extension: 'jpg' | 'png' | 'webp';
  supportsQuality: boolean;
  description: string;
}

export interface ImageCompressionOptions {
  outputFormat: SupportedImageMime;
  quality: number;
  backgroundColor?: string;
}

export interface ImageCompressionResult {
  blob: Blob;
  objectUrl: string;
  inputMime: SupportedImageMime;
  outputFormat: SupportedImageMime;
  outputFilename: string;
  originalSize: number;
  compressedSize: number;
  width: number;
  height: number;
  hadTransparencyFlattened: boolean;
}
