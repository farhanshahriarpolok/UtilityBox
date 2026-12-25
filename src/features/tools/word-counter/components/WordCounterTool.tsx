import { Check, Copy, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { analyzeText } from '@/features/tools/word-counter/engine';

export function WordCounterTool() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const stats = analyzeText(text);

  const handleCopy = async () => {
    if (!text) {
      return;
    }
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
    setText('');
    setCopied(false);
  };

  const metricCards = [
    { label: 'Words', value: stats.words.toLocaleString() },
    { label: 'Characters', value: stats.characters.toLocaleString() },
    { label: 'Characters (no spaces)', value: stats.charactersNoSpaces.toLocaleString() },
    { label: 'Sentences', value: stats.sentences.toLocaleString() },
    { label: 'Paragraphs', value: stats.paragraphs.toLocaleString() },
    { label: 'Reading time', value: stats.readingTimeLabel },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Live Stats Grid */}
      <div
        aria-label="Text statistics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {metricCards.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
          >
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              {metric.label}
            </p>
            <p className="mt-1.5 text-2xl font-bold tracking-tight text-[var(--color-text)]">
              {metric.value}
            </p>
          </div>
        ))}
      </div>

      {/* Text Input Area */}
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label
            htmlFor="word-counter-input"
            className="text-sm font-semibold text-[var(--color-text)]"
          >
            Enter or paste your text
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!text}
              onClick={handleCopy}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-xs font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[var(--color-success)]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy text</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!text}
              onClick={handleClear}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        <textarea
          id="word-counter-input"
          rows={10}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Start typing or paste English, Bangla, or multilingual text here..."
          className="w-full resize-y rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
        />
      </div>
    </div>
  );
}
