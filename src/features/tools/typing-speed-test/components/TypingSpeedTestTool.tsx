import { RotateCcw, Shuffle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ToolStatusBanner } from '@/components/tools/ToolStatusBanner';
import { calculateTypingMetrics } from '@/features/tools/typing-speed-test/engine';
import { pickRandomPassage, TYPING_PASSAGES } from '@/features/tools/typing-speed-test/passages';

type TestDuration = 30 | 60;
type TestStatus = 'idle' | 'running' | 'finished';

export function TypingSpeedTestTool() {
  const [duration, setDuration] = useState<TestDuration>(30);
  const [passage, setPassage] = useState<string>(TYPING_PASSAGES[0]!);
  const [typed, setTyped] = useState('');
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [status, setStatus] = useState<TestStatus>('idle');

  const intervalRef = useRef<number | null>(null);
  const timeLeftRef = useRef<number>(30);

  const clearTimer = () => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, []);

  const startTimer = () => {
    clearTimer();
    intervalRef.current = window.setInterval(() => {
      const next = Math.max(0, timeLeftRef.current - 1);
      timeLeftRef.current = next;
      setTimeLeft(next);
      if (next === 0) {
        clearTimer();
        setStatus('finished');
      }
    }, 1000);
  };

  const handleDurationChange = (nextDuration: TestDuration) => {
    if (status === 'running') {
      return;
    }
    clearTimer();
    timeLeftRef.current = nextDuration;
    setDuration(nextDuration);
    setTimeLeft(nextDuration);
    setTyped('');
    setStatus('idle');
  };

  const handleRestart = () => {
    clearTimer();
    timeLeftRef.current = duration;
    setTyped('');
    setTimeLeft(duration);
    setStatus('idle');
  };

  const handleNewPassage = () => {
    if (status === 'running') {
      return;
    }
    clearTimer();
    timeLeftRef.current = duration;
    setPassage((prev) => pickRandomPassage(prev));
    setTyped('');
    setTimeLeft(duration);
    setStatus('idle');
  };

  const handleInputChange = (rawValue: string) => {
    if (status === 'finished') {
      return;
    }

    const normalized = rawValue.slice(0, passage.length);

    if (status === 'idle' && normalized.length > 0) {
      setStatus('running');
      startTimer();
    }

    setTyped(normalized);

    if (normalized.length === passage.length && normalized.length > 0) {
      clearTimer();
      setStatus('finished');
    }
  };

  const elapsedSeconds =
    status === 'idle' ? 0 : Math.max(1, duration - timeLeft);
  const metrics = calculateTypingMetrics(passage, typed, elapsedSeconds);

  return (
    <div className="space-y-6">
      {/* Controls & Mode */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5">
        <div className="flex items-center gap-2" role="group" aria-label="Test duration">
          {([30, 60] as const).map((secs) => {
            const selected = duration === secs;
            return (
              <button
                key={secs}
                type="button"
                disabled={status === 'running'}
                aria-pressed={selected}
                onClick={() => handleDurationChange(secs)}
                className={[
                  'inline-flex min-h-10 items-center rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                  selected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
                ].join(' ')}
              >
                {secs}s
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={status === 'running'}
            onClick={handleNewPassage}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            <span>New passage</span>
          </button>

          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Live Metrics */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
          <p className="text-xs text-[var(--color-text-muted)]">Time left</p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-primary)]">{timeLeft}s</p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
          <p className="text-xs text-[var(--color-text-muted)]">WPM</p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-text)]">{metrics.wpm}</p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
          <p className="text-xs text-[var(--color-text-muted)]">Accuracy</p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-text)]">
            {metrics.accuracy}%
          </p>
        </div>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]">
          <p className="text-xs text-[var(--color-text-muted)]">Errors</p>
          <p className="mt-1 text-2xl font-bold text-[var(--color-text)]">
            {metrics.incorrectChars}
          </p>
        </div>
      </div>

      {status === 'finished' && (
        <ToolStatusBanner
          variant="success"
          title="Test complete"
          message={`Final speed: ${metrics.wpm} WPM with ${metrics.accuracy}% accuracy (${metrics.correctChars} correct characters).`}
        />
      )}

      {/* Passage & Input */}
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div
          aria-label="Target passage"
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 font-mono text-sm leading-relaxed sm:text-base"
        >
          {Array.from(passage).map((char, index) => {
            const isTyped = index < typed.length;
            const isCurrent = index === typed.length && status !== 'finished';
            const isCorrect = isTyped && typed[index] === char;

            let colorClass = 'text-[var(--color-text-muted)]';
            if (isTyped) {
              colorClass = isCorrect
                ? 'text-[var(--color-success)]'
                : 'bg-red-500/15 text-red-600 underline dark:text-red-400';
            }

            return (
              <span
                key={index}
                className={[
                  colorClass,
                  isCurrent ? 'border-b-2 border-[var(--color-primary)]' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {char}
              </span>
            );
          })}
        </div>

        <div className="space-y-2">
          <label
            htmlFor="typing-speed-input"
            className="block text-sm font-semibold text-[var(--color-text)]"
          >
            {status === 'idle'
              ? 'Start typing below to begin the timer'
              : status === 'running'
                ? 'Keep typing...'
                : 'Test finished — click Restart to try again'}
          </label>
          <textarea
            id="typing-speed-input"
            rows={4}
            value={typed}
            disabled={status === 'finished'}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder="Begin typing the passage shown above..."
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            className="w-full resize-none rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 font-mono text-sm leading-relaxed text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>
      </div>
    </div>
  );
}
