import { Check, Copy, Minimize2, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolStatusBanner } from '@/components/tools/ToolStatusBanner';
import { Badge } from '@/components/ui/Badge';
import { formatJson, type JsonFormatMode } from '@/features/tools/json-formatter/engine';
import { formatBytes } from '@/utils/formatBytes';

export function JsonFormatterTool() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState<2 | 4>(2);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [meta, setMeta] = useState<{
    parsedType: string;
    lineCount: number;
    byteSize: number;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const runFormat = (mode: JsonFormatMode, nextIndent: 2 | 4 = indent) => {
    const result = formatJson(input, mode, nextIndent);
    if (!result.ok) {
      setErrorMessage(result.error);
      setStatusMessage(null);
      setOutput('');
      setMeta(null);
      return;
    }

    setErrorMessage(null);
    setOutput(result.output);
    setMeta({
      parsedType: result.parsedType,
      lineCount: result.lineCount,
      byteSize: result.byteSize,
    });
    setStatusMessage(
      mode === 'minify'
        ? `Valid JSON minified (${result.parsedType}).`
        : `Valid JSON formatted with ${nextIndent}-space indentation (${result.parsedType}).`,
    );
  };

  const handleValidateOnly = () => {
    const result = formatJson(input, 'pretty', indent);
    if (!result.ok) {
      setErrorMessage(result.error);
      setStatusMessage(null);
      setMeta(null);
      return;
    }
    setErrorMessage(null);
    setOutput('');
    setStatusMessage(`Valid JSON (${result.parsedType}).`);
    setMeta({
      parsedType: result.parsedType,
      lineCount: result.lineCount,
      byteSize: result.byteSize,
    });
  };

  const handleCopyOutput = async () => {
    if (!output) {
      return;
    }
    try {
      await navigator.clipboard.writeText(output);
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
    setInput('');
    setOutput('');
    setErrorMessage(null);
    setStatusMessage(null);
    setMeta(null);
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => runFormat('pretty', indent)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Format JSON</span>
          </button>

          <button
            type="button"
            onClick={() => runFormat('minify', indent)}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            <Minimize2 className="h-4 w-4" aria-hidden="true" />
            <span>Minify</span>
          </button>

          <button
            type="button"
            onClick={handleValidateOnly}
            className="inline-flex min-h-10 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            Validate
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="json-indent-select"
            className="text-xs font-medium text-[var(--color-text-muted)]"
          >
            Indent
          </label>
          <select
            id="json-indent-select"
            value={indent}
            onChange={(event) => setIndent(Number(event.target.value) === 4 ? 4 : 2)}
            className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
          >
            <option value={2}>2 spaces</option>
            <option value={4}>4 spaces</option>
          </select>

          <button
            type="button"
            disabled={!input && !output}
            onClick={handleClear}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <ToolStatusBanner variant="error" title="Invalid JSON" message={errorMessage} />
      )}

      {!errorMessage && statusMessage && (
        <ToolStatusBanner variant="success" title="JSON verified" message={statusMessage} />
      )}

      {/* Split Input / Output */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="json-input-editor"
              className="text-sm font-semibold text-[var(--color-text)]"
            >
              JSON Input
            </label>
            <span className="text-xs text-[var(--color-text-muted)]">
              {input ? formatBytes(new TextEncoder().encode(input).length) : '0 B'}
            </span>
          </div>
          <textarea
            id="json-input-editor"
            rows={14}
            spellCheck={false}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder='{"name": "UtilityBox", "tools": [1, 2, 3]}'
            className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none sm:text-sm"
          />
        </div>

        <div className="space-y-2.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <label
                htmlFor="json-output-viewer"
                className="text-sm font-semibold text-[var(--color-text)]"
              >
                Formatted Output
              </label>
              {meta && (
                <Badge variant="neutral">
                  {meta.lineCount} {meta.lineCount === 1 ? 'line' : 'lines'} &middot;{' '}
                  {formatBytes(meta.byteSize)}
                </Badge>
              )}
            </div>

            <button
              type="button"
              disabled={!output}
              onClick={handleCopyOutput}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1.5 text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy output</span>
                </>
              )}
            </button>
          </div>
          <textarea
            id="json-output-viewer"
            rows={14}
            readOnly
            spellCheck={false}
            value={output}
            placeholder="Formatted or minified JSON output will appear here."
            className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 font-mono text-xs leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none sm:text-sm"
          />
        </div>
      </div>
    </div>
  );
}
