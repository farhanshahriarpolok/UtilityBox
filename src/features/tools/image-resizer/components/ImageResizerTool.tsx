import { Download, Lock, LockOpen, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FileDropzone } from '@/components/tools/FileDropzone';
import { ToolStatusBanner } from '@/components/tools/ToolStatusBanner';
import { Badge } from '@/components/ui/Badge';
import {
  ACCEPTED_INPUT_ATTRIBUTE,
  getOutputFormatOption,
  MAX_MEGAPIXELS,
  OUTPUT_FORMAT_OPTIONS,
} from '@/features/tools/image-compressor/constants';
import {
  decodeImageFile,
  validateImageFile,
} from '@/features/tools/image-compressor/engine';
import {
  ImageCompressionError,
  type SupportedImageMime,
} from '@/features/tools/image-compressor/types';
import {
  calculateAspectHeight,
  calculateAspectWidth,
  MAX_DIMENSION_PX,
  resizeImage,
  type ImageResizeResult,
} from '@/features/tools/image-resizer/engine';
import { downloadBlob } from '@/utils/download';
import { formatBytes } from '@/utils/formatBytes';

const DIMENSION_PRESETS = [
  { label: '1920 × 1080', width: 1920, height: 1080 },
  { label: '1280 × 720', width: 1280, height: 720 },
  { label: '1080 × 1080', width: 1080, height: 1080 },
  { label: '800 × 600', width: 800, height: 600 },
] as const;

type ResizerStatus = 'idle' | 'processing' | 'success' | 'error';

export function ImageResizerTool() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [originalDims, setOriginalDims] = useState<{ width: number; height: number } | null>(null);
  const [originalPreviewUrl, setOriginalPreviewUrl] = useState<string | null>(null);
  const [widthInput, setWidthInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [lockAspect, setLockAspect] = useState(true);
  const [outputFormat, setOutputFormat] = useState<SupportedImageMime>('image/png');
  const [status, setStatus] = useState<ResizerStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ImageResizeResult | null>(null);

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
    setOriginalDims(null);
    setOriginalPreviewUrl(null);
    setWidthInput('');
    setHeightInput('');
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

    const reqId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const detectedMime = await validateImageFile(file, controller.signal);
      const decoded = await decodeImageFile(file, controller.signal);
      const dims = { width: decoded.width, height: decoded.height };
      decoded.cleanup();

      if (reqId !== requestIdRef.current) {
        return;
      }

      const previewUrl = URL.createObjectURL(file);
      originalUrlRef.current = previewUrl;
      setSelectedFile(file);
      setOriginalDims(dims);
      setOriginalPreviewUrl(previewUrl);
      setWidthInput(String(dims.width));
      setHeightInput(String(dims.height));
      setOutputFormat(detectedMime);
      setStatus('idle');
    } catch (error) {
      if (reqId !== requestIdRef.current) {
        return;
      }
      if (error instanceof ImageCompressionError && error.code === 'ABORTED') {
        return;
      }
      setSelectedFile(null);
      setOriginalDims(null);
      setOriginalPreviewUrl(null);
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to load the selected image.',
      );
    }
  };

  const handleWidthChange = (raw: string) => {
    setWidthInput(raw);
    const parsed = Number(raw);
    if (lockAspect && originalDims && Number.isInteger(parsed) && parsed > 0) {
      setHeightInput(
        String(calculateAspectHeight(parsed, originalDims.width, originalDims.height)),
      );
    }
  };

  const handleHeightChange = (raw: string) => {
    setHeightInput(raw);
    const parsed = Number(raw);
    if (lockAspect && originalDims && Number.isInteger(parsed) && parsed > 0) {
      setWidthInput(
        String(calculateAspectWidth(parsed, originalDims.width, originalDims.height)),
      );
    }
  };

  const applyPreset = (presetWidth: number, presetHeight: number) => {
    if (lockAspect && originalDims) {
      setWidthInput(String(presetWidth));
      setHeightInput(
        String(calculateAspectHeight(presetWidth, originalDims.width, originalDims.height)),
      );
      return;
    }
    setWidthInput(String(presetWidth));
    setHeightInput(String(presetHeight));
  };

  const handleResize = async () => {
    if (!selectedFile) {
      return;
    }

    const width = Number(widthInput);
    const height = Number(heightInput);

    cancelInFlight();
    revokeResultUrl();
    setResult(null);
    setErrorMessage(null);
    setStatus('processing');

    const reqId = ++requestIdRef.current;
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const resized = await resizeImage(
        selectedFile,
        {
          width,
          height,
          outputFormat,
        },
        controller.signal,
      );

      if (reqId !== requestIdRef.current) {
        URL.revokeObjectURL(resized.objectUrl);
        return;
      }

      resultUrlRef.current = resized.objectUrl;
      setResult(resized);
      setStatus('success');
    } catch (error) {
      if (reqId !== requestIdRef.current) {
        return;
      }
      if (error instanceof ImageCompressionError && error.code === 'ABORTED') {
        return;
      }
      setStatus('error');
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to resize the image.',
      );
    }
  };

  const targetWidth = Number(widthInput);
  const targetHeight = Number(heightInput);
  const isUpscaling =
    Boolean(originalDims) &&
    Number.isFinite(targetWidth) &&
    Number.isFinite(targetHeight) &&
    ((originalDims && targetWidth > originalDims.width) ||
      (originalDims && targetHeight > originalDims.height));

  return (
    <div className="space-y-6">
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
            selectedFile && originalDims
              ? {
                  name: `${selectedFile.name} (${originalDims.width} × ${originalDims.height} px)`,
                  sizeLabel: formatBytes(selectedFile.size),
                }
              : null
          }
          onFileSelect={handleFileSelect}
          onClear={handleReset}
        />

        {status === 'error' && errorMessage && (
          <ToolStatusBanner variant="error" title="Resize error" message={errorMessage} />
        )}
      </div>

      {selectedFile && originalDims && (
        <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              2. Resize dimensions &amp; format
            </h2>
            <button
              type="button"
              onClick={() => setLockAspect((prev) => !prev)}
              aria-pressed={lockAspect}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
            >
              {lockAspect ? (
                <>
                  <Lock className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>Aspect ratio locked</span>
                </>
              ) : (
                <>
                  <LockOpen className="h-3.5 w-3.5 text-[var(--color-text-muted)]" aria-hidden="true" />
                  <span>Aspect ratio unlocked</span>
                </>
              )}
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="resize-width"
                className="block text-sm font-medium text-[var(--color-text)]"
              >
                Width (px)
              </label>
              <input
                id="resize-width"
                type="number"
                min={1}
                max={MAX_DIMENSION_PX}
                value={widthInput}
                disabled={status === 'processing'}
                onChange={(e) => handleWidthChange(e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="resize-height"
                className="block text-sm font-medium text-[var(--color-text)]"
              >
                Height (px)
              </label>
              <input
                id="resize-height"
                type="number"
                min={1}
                max={MAX_DIMENSION_PX}
                value={heightInput}
                disabled={status === 'processing'}
                onChange={(e) => handleHeightChange(e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-[var(--color-text-muted)]">
              Dimension presets
            </span>
            <div className="flex flex-wrap gap-2">
              {DIMENSION_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  disabled={status === 'processing'}
                  onClick={() => applyPreset(preset.width, preset.height)}
                  className="inline-flex min-h-9 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                disabled={status === 'processing'}
                onClick={() => {
                  const w = Math.max(1, Math.round(originalDims.width / 2));
                  const h = Math.max(1, Math.round(originalDims.height / 2));
                  setWidthInput(String(w));
                  setHeightInput(String(h));
                }}
                className="inline-flex min-h-9 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
              >
                50% scale
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-[var(--color-text)]">
              Output format
            </span>
            <div className="grid grid-cols-3 gap-2 sm:max-w-md" role="group" aria-label="Output format">
              {OUTPUT_FORMAT_OPTIONS.map((option) => {
                const selected = outputFormat === option.mime;
                return (
                  <button
                    key={option.mime}
                    type="button"
                    disabled={status === 'processing'}
                    aria-pressed={selected}
                    onClick={() => setOutputFormat(option.mime)}
                    className={[
                      'inline-flex min-h-10 items-center justify-center rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                      selected
                        ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                        : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                    ].join(' ')}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {isUpscaling && (
            <ToolStatusBanner
              variant="warning"
              title="Upscaling notice"
              message="The target dimensions exceed the original image dimensions. Upscaling may soften image details."
            />
          )}

          {outputFormat === 'image/jpeg' && (
            <ToolStatusBanner
              variant="info"
              message="JPEG does not support transparency; any transparent areas will be filled with white (#ffffff). Choose PNG or WebP to preserve transparency."
            />
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={status === 'processing'}
              onClick={handleResize}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
            >
              {status === 'processing' ? 'Resizing...' : 'Resize Image'}
            </button>

            <button
              type="button"
              disabled={status === 'processing'}
              onClick={handleReset}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-muted)]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Start over</span>
            </button>
          </div>
        </div>
      )}

      {status === 'success' && result && originalPreviewUrl && (
        <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              3. Resized result
            </h2>
            <Badge variant="success">
              {result.outputWidth} &times; {result.outputHeight} px &middot;{' '}
              {formatBytes(result.outputSize)}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Original</p>
              <p className="mt-1 text-base font-bold text-[var(--color-text)]">
                {result.originalWidth} &times; {result.originalHeight} px (
                {formatBytes(result.originalSize)})
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Resized output</p>
              <p className="mt-1 text-base font-bold text-[var(--color-text)]">
                {result.outputWidth} &times; {result.outputHeight} px (
                {formatBytes(result.outputSize)})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <figure className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
              <figcaption className="text-xs font-medium text-[var(--color-text-muted)]">
                Original ({result.originalWidth} &times; {result.originalHeight})
              </figcaption>
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[var(--color-surface-muted)]">
                <img
                  src={originalPreviewUrl}
                  alt="Original image preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </figure>

            <figure className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3">
              <figcaption className="text-xs font-medium text-[var(--color-text-muted)]">
                Resized ({result.outputWidth} &times; {result.outputHeight})
              </figcaption>
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-[var(--color-surface-muted)]">
                <img
                  src={result.objectUrl}
                  alt="Resized image preview"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </figure>
          </div>

          <button
            type="button"
            onClick={() => downloadBlob(result.blob, result.outputFilename)}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download {getOutputFormatOption(result.outputFormat).label}</span>
          </button>
        </div>
      )}
    </div>
  );
}
