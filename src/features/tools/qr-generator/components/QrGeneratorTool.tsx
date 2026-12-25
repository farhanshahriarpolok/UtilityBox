import { Check, Copy, Download, QrCode, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolStatusBanner } from '@/components/tools/ToolStatusBanner';
import {
  generateQrCode,
  getContrastRatio,
  MAX_QR_INPUT_LENGTH,
  QR_SIZES,
  validateQrInput,
  type QrErrorCorrectionLevel,
  type QrGenerateResult,
  type QrSize,
} from '@/features/tools/qr-generator/engine';
import { downloadBlob } from '@/utils/download';

const ERROR_LEVELS: readonly { value: QrErrorCorrectionLevel; label: string }[] = [
  { value: 'L', label: 'L (7%)' },
  { value: 'M', label: 'M (15%)' },
  { value: 'Q', label: 'Q (25%)' },
  { value: 'H', label: 'H (30%)' },
] as const;

export function QrGeneratorTool() {
  const [text, setText] = useState('https://utilitybox.pages.dev');
  const [size, setSize] = useState<QrSize>(256);
  const [errorLevel, setErrorLevel] = useState<QrErrorCorrectionLevel>('M');
  const [foregroundColor, setForegroundColor] = useState('#0f172a');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [result, setResult] = useState<QrGenerateResult | null>(null);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);

  const validationError = text.length > 0 ? validateQrInput(text) : null;
  const errorMessage = validationError ?? generationError;

  useEffect(() => {
    return () => {
      requestIdRef.current += 1;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const runGeneration = async (
    nextText: string,
    nextSize: QrSize,
    nextLevel: QrErrorCorrectionLevel,
    nextFg: string,
    nextBg: string,
  ) => {
    const explicitError = validateQrInput(nextText);
    if (explicitError) {
      requestIdRef.current += 1;
      setGenerationError(explicitError);
      setResult(null);
      return;
    }

    const reqId = ++requestIdRef.current;
    setIsGenerating(true);
    setGenerationError(null);

    try {
      const generated = await generateQrCode({
        text: nextText,
        size: nextSize,
        errorCorrectionLevel: nextLevel,
        foregroundColor: nextFg,
        backgroundColor: nextBg,
      });
      if (reqId !== requestIdRef.current) {
        return;
      }
      setResult(generated);
    } catch (error) {
      if (reqId !== requestIdRef.current) {
        return;
      }
      setResult(null);
      setGenerationError(
        error instanceof Error ? error.message : 'Unable to generate QR code.',
      );
    } finally {
      if (reqId === requestIdRef.current) {
        setIsGenerating(false);
      }
    }
  };

  useEffect(() => {
    if (text.length === 0 || validationError) {
      return;
    }

    let cancelled = false;
    const reqId = ++requestIdRef.current;

    generateQrCode({
      text,
      size,
      errorCorrectionLevel: errorLevel,
      foregroundColor,
      backgroundColor,
    })
      .then((generated) => {
        if (!cancelled && reqId === requestIdRef.current) {
          setResult(generated);
          setGenerationError(null);
        }
      })
      .catch((error: unknown) => {
        if (!cancelled && reqId === requestIdRef.current) {
          setResult(null);
          setGenerationError(
            error instanceof Error ? error.message : 'Unable to generate QR code.',
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [text, size, errorLevel, foregroundColor, backgroundColor, validationError]);

  const activeResult = text.length === 0 || validationError ? null : result;

  const contrastRatio = getContrastRatio(foregroundColor, backgroundColor);
  const hasLowContrast = contrastRatio < 3.0;

  const handleDownloadPng = async () => {
    if (!activeResult) return;
    try {
      const response = await fetch(activeResult.pngDataUrl);
      const blob = await response.blob();
      downloadBlob(blob, 'utilitybox-qr.png');
    } catch {
      setGenerationError('Unable to download the PNG image.');
    }
  };

  const handleDownloadSvg = () => {
    if (!activeResult) return;
    const blob = new Blob([activeResult.svgString], {
      type: 'image/svg+xml;charset=utf-8',
    });
    downloadBlob(blob, 'utilitybox-qr.svg');
  };

  const handleCopyText = async () => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleClear = () => {
    requestIdRef.current += 1;
    setText('');
    setResult(null);
    setGenerationError(null);
    setCopied(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Controls */}
      <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6 lg:col-span-3">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="qr-text-input"
              className="text-sm font-semibold text-[var(--color-text)]"
            >
              Text or URL
            </label>
            <span className="text-xs text-[var(--color-text-muted)]">
              {text.trim().length} / {MAX_QR_INPUT_LENGTH}
            </span>
          </div>
          <textarea
            id="qr-text-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="https://example.com or any plain text..."
            className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="qr-size-select"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              Size (px)
            </label>
            <select
              id="qr-size-select"
              value={size}
              onChange={(e) => setSize(Number(e.target.value) as QrSize)}
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
            >
              {QR_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s} &times; {s} px
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qr-ecc-select"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              Error correction
            </label>
            <select
              id="qr-ecc-select"
              value={errorLevel}
              onChange={(e) => setErrorLevel(e.target.value as QrErrorCorrectionLevel)}
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
            >
              {ERROR_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qr-fg-color"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              Foreground color
            </label>
            <div className="flex items-center gap-2">
              <input
                id="qr-fg-color"
                type="color"
                value={foregroundColor}
                onChange={(e) => setForegroundColor(e.target.value)}
                className="h-11 w-14 cursor-pointer rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-1"
              />
              <span className="font-mono text-xs text-[var(--color-text-muted)]">
                {foregroundColor}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qr-bg-color"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              Background color
            </label>
            <div className="flex items-center gap-2">
              <input
                id="qr-bg-color"
                type="color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                className="h-11 w-14 cursor-pointer rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-1"
              />
              <span className="font-mono text-xs text-[var(--color-text-muted)]">
                {backgroundColor}
              </span>
            </div>
          </div>
        </div>

        {hasLowContrast && (
          <ToolStatusBanner
            variant="warning"
            title="Low color contrast"
            message={`Current contrast ratio is ${contrastRatio}:1. Use a darker foreground on a lighter background (at least 3:1) so QR scanners can read it reliably.`}
          />
        )}

        {errorMessage && (
          <ToolStatusBanner variant="error" title="Invalid input" message={errorMessage} />
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={isGenerating}
            onClick={() =>
              void runGeneration(text, size, errorLevel, foregroundColor, backgroundColor)
            }
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60"
          >
            <QrCode className="h-4 w-4" aria-hidden="true" />
            <span>Generate QR Code</span>
          </button>

          <button
            type="button"
            disabled={!text.trim()}
            onClick={handleCopyText}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] disabled:opacity-50"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-[var(--color-success)]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>Copy text</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Preview & Downloads */}
      <div className="flex flex-col items-center justify-between gap-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6 lg:col-span-2">
        <div className="w-full text-center">
          <h2 className="text-base font-semibold text-[var(--color-text)]">QR Preview</h2>
        </div>

        <div className="flex min-h-60 w-full items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
          {activeResult ? (
            <img
              src={activeResult.pngDataUrl}
              alt="Generated QR code"
              className="max-h-64 max-w-full rounded-md"
            />
          ) : (
            <p className="text-sm text-[var(--color-text-muted)]">
              Enter valid text or a URL to preview your QR code.
            </p>
          )}
        </div>

        <div className="flex w-full flex-wrap justify-center gap-2">
          <button
            type="button"
            disabled={!activeResult}
            onClick={() => void handleDownloadPng()}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download PNG</span>
          </button>

          <button
            type="button"
            disabled={!activeResult}
            onClick={handleDownloadSvg}
            className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download SVG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
