import { Download, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { ToolStatusBanner } from '@/components/tools/ToolStatusBanner';
import { Badge } from '@/components/ui/Badge';
import {
  ACCEPTED_INPUT_ATTRIBUTE,
  DEFAULT_QUALITY,
  getOutputFormatOption,
  MAX_MEGAPIXELS,
  MAX_QUALITY,
  MIN_QUALITY,
  OUTPUT_FORMAT_OPTIONS,
} from '@/features/tools/image-compressor/constants';
import { compressImage, validateImageFile } from '@/features/tools/image-compressor/engine';
import {
  ImageCompressionError,
  type ImageCompressionResult,
  type SupportedImageMime,
} from '@/features/tools/image-compressor/types';
import { downloadBlob } from '@/utils/download';
import { calculateSizeDelta, formatBytes } from '@/utils/formatBytes';

type CompressorStatus = 'idle' | 'processing' | 'success' | 'error';

export function ImageCompressorTool() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [detectedInputMime, setDetectedInputMime] = useState<SupportedImageMime | null>(null);
  const [originalPreviewUrl, setOriginalPreviewUrl] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<SupportedImageMime>('image/webp');
  const [quality, setQuality] = useState<number>(DEFAULT_QUALITY);
  const [status, setStatus] = useState<CompressorStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ImageCompressionResult | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);
  const originalUrlRef = useRef<string | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  const revokeOriginalUrl = () => {
    if (originalUrlRef.current) {
      URL.revokeObjectURL(originalUrlRef.current);
      originalUrlRef.current = null;
    }
  };

  const revokeResultUrl = () => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
  };

  const cancelInFlight = () => {
    requestIdRef.current += 1;
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  };

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      revokeOriginalUrl();
      revokeResultUrl();
    };
  }, []);

  const handleReset = () => {
    cancelInFlight();
    revokeOriginalUrl();
    revokeResultUrl();
    setSelectedFile(null);
    setDetectedInputMime(null);
    setOriginalPreviewUrl(null);
    setResult(null);
    setErrorMessage(null);
    setStatus('idle');
  };

  const handleFileSelect = async (file: File) => {
    cancelInFlight();
    revokeOriginalUrl();
    revokeResultUrl();
    setResult(null);
    setErrorMessage(null);

    const currentRequestId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const mime = await validateImageFile(file, controller.signal);
      if (currentRequestId !== requestIdRef.current) {
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      originalUrlRef.current = previewUrl;
      setSelectedFile(file);
      setDetectedInputMime(mime);
      setOriginalPreviewUrl(previewUrl);
      setStatus('idle');
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) {
        return;
      }
      if (error instanceof ImageCompressionError && error.code === 'ABORTED') {
        return;
      }
      setSelectedFile(null);
      setDetectedInputMime(null);
      setOriginalPreviewUrl(null);
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'The selected file could not be validated.',
      );
    }
  };

  const handleCompress = async () => {
    if (!selectedFile) {
      return;
    }

    cancelInFlight();
    revokeResultUrl();
    setResult(null);
    setErrorMessage(null);
    setStatus('processing');

    const currentRequestId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const compressed = await compressImage(
        selectedFile,
        {
          outputFormat,
          quality,
        },
        controller.signal,
      );

      if (currentRequestId !== requestIdRef.current) {
        URL.revokeObjectURL(compressed.objectUrl);
        return;
      }

      resultUrlRef.current = compressed.objectUrl;
      setResult(compressed);
      setStatus('success');
    } catch (error) {
      if (currentRequestId !== requestIdRef.current) {
        return;
      }
      if (error instanceof ImageCompressionError && error.code === 'ABORTED') {
        return;
      }
      setStatus('error');
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while compressing the image.',
      );
    }
  };

  const selectedFormatOption = getOutputFormatOption(outputFormat);
  const showTransparencyWarning =
    (detectedInputMime === 'image/png' || detectedInputMime === 'image/webp') &&
    outputFormat === 'image/jpeg';

  const sizeDelta = result
    ? calculateSizeDelta(result.originalSize, result.compressedSize)
    : null;

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            1. Select an image
          </h2>
          <span className="text-xs text-[var(--color-text-muted)]">
            Max {MAX_MEGAPIXELS} megapixels &middot; Max 20 MB
          </span>
        </div>

        <FileDropzone
          accept={ACCEPTED_INPUT_ATTRIBUTE}
          acceptedFormatsLabel="JPEG, PNG, WebP"
          maxSizeLabel="20 MB"
          disabled={status === 'processing'}
          selectedFile={
            selectedFile
              ? {
                  name: selectedFile.name,
                  sizeLabel: formatBytes(selectedFile.size),
                }
              : null
          }
          onFileSelect={handleFileSelect}
          onClear={handleReset}
        />

        {status === 'error' && errorMessage && (
          <ToolStatusBanner
            variant="error"
            title="Could not process image"
            message={errorMessage}
          />
        )}
      </div>

      {/* Compression Settings */}
      {selectedFile && (
        <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="flex items-center gap-2">
            <SlidersHorizontal
              className="h-4 w-4 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              2. Compression settings
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Output Format */}
            <div className="space-y-2.5">
              <span className="block text-sm font-medium text-[var(--color-text)]">
                Output format
              </span>
              <div className="grid grid-cols-3 gap-2" role="group" aria-label="Output format">
                {OUTPUT_FORMAT_OPTIONS.map((option) => {
                  const isSelected = outputFormat === option.mime;
                  return (
                    <button
                      key={option.mime}
                      type="button"
                      disabled={status === 'processing'}
                      aria-pressed={isSelected}
                      onClick={() => setOutputFormat(option.mime)}
                      className={[
                        'inline-flex min-h-10 items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                        isSelected
                          ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                          : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                      ].join(' ')}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
                {selectedFormatOption.description}
              </p>
            </div>

            {/* Quality Slider */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="compression-quality"
                  className="text-sm font-medium text-[var(--color-text)]"
                >
                  Quality
                </label>
                <span className="text-sm font-semibold text-[var(--color-primary)]">
                  {selectedFormatOption.supportsQuality ? `${quality}%` : 'Lossless'}
                </span>
              </div>
              <input
                id="compression-quality"
                type="range"
                min={MIN_QUALITY}
                max={MAX_QUALITY}
                step={1}
                value={quality}
                disabled={!selectedFormatOption.supportsQuality || status === 'processing'}
                onChange={(event) => setQuality(Number(event.target.value))}
                aria-label="Compression quality"
                className="h-2 w-full cursor-pointer accent-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
              />
              <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
                {selectedFormatOption.supportsQuality
                  ? 'Lower quality reduces file size further; 75%–85% usually balances clarity and size well.'
                  : 'PNG is lossless; the quality slider applies only to JPEG and WebP.'}
              </p>
            </div>
          </div>

          {showTransparencyWarning && (
            <ToolStatusBanner
              variant="warning"
              title="Transparency will be flattened"
              message="JPEG does not support alpha transparency. Any transparent pixels will be filled with a solid white (#ffffff) background."
            />
          )}

          {status === 'processing' && (
            <ToolStatusBanner
              variant="processing"
              title="Compressing image..."
              message="Decoding and encoding your image locally in the browser."
            />
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              disabled={status === 'processing'}
              onClick={handleCompress}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {status === 'processing' ? 'Compressing...' : 'Compress Image'}
            </button>

            <button
              type="button"
              disabled={status === 'processing'}
              onClick={handleReset}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-muted)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Start over</span>
            </button>
          </div>
        </div>
      )}

      {/* Results Section */}
      {status === 'success' && result && sizeDelta && originalPreviewUrl && (
        <div className="space-y-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--color-text)]">
                3. Compression result
              </h2>
              <p className="text-xs text-[var(--color-text-muted)]">
                {result.width} &times; {result.height} px &middot; Output format:{' '}
                {getOutputFormatOption(result.outputFormat).label}
              </p>
            </div>

            {sizeDelta.isSmaller && (
              <Badge variant="success">
                Saved {formatBytes(sizeDelta.deltaBytes)} ({sizeDelta.percentChange}% smaller)
              </Badge>
            )}
            {sizeDelta.isLarger && (
              <Badge variant="neutral">
                Increased by {formatBytes(Math.abs(sizeDelta.deltaBytes))} (
                {sizeDelta.percentChange}% larger)
              </Badge>
            )}
            {sizeDelta.isEqual && <Badge variant="neutral">Same file size (0% change)</Badge>}
          </div>

          {sizeDelta.isLarger && (
            <ToolStatusBanner
              variant="info"
              title="Output is larger than the original"
              message="Converting to a lossless format (PNG) or using a high quality setting can produce a larger file. Try WebP or a lower quality percentage for smaller output."
            />
          )}

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Original size</p>
              <p className="mt-1 text-lg font-bold text-[var(--color-text)]">
                {formatBytes(result.originalSize)}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Compressed size</p>
              <p className="mt-1 text-lg font-bold text-[var(--color-text)]">
                {formatBytes(result.compressedSize)}
              </p>
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">
                {sizeDelta.isLarger ? 'Size increased' : 'Space saved'}
              </p>
              <p
                className={[
                  'mt-1 text-lg font-bold',
                  sizeDelta.isSmaller
                    ? 'text-[var(--color-success)]'
                    : 'text-[var(--color-text)]',
                ].join(' ')}
              >
                {sizeDelta.isEqual
                  ? '0 B (0%)'
                  : `${formatBytes(Math.abs(sizeDelta.deltaBytes))} (${sizeDelta.percentChange}%)`}
              </p>
            </div>
          </div>

          {/* Side-by-Side Previews */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <figure className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
              <figcaption className="flex items-center justify-between text-xs font-medium text-[var(--color-text-muted)]">
                <span>Original</span>
                <span>{formatBytes(result.originalSize)}</span>
              </figcaption>
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[var(--color-surface-muted)]">
                <img
                  src={originalPreviewUrl}
                  alt="Original uploaded preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </figure>

            <figure className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
              <figcaption className="flex items-center justify-between text-xs font-medium text-[var(--color-text-muted)]">
                <span>
                  Compressed ({getOutputFormatOption(result.outputFormat).label})
                </span>
                <span>{formatBytes(result.compressedSize)}</span>
              </figcaption>
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[var(--color-surface-muted)]">
                <img
                  src={result.objectUrl}
                  alt="Compressed output preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </figure>
          </div>

          {/* Download & Restart */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => downloadBlob(result.blob, result.outputFilename)}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download {getOutputFormatOption(result.outputFormat).label}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-muted)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Compress another image</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
