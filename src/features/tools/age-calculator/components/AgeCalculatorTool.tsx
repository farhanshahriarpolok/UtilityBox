import { Cake, Calendar, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ToolStatusBanner } from '@/components/tools/ToolStatusBanner';
import { Badge } from '@/components/ui/Badge';
import {
  calculateAge,
  getTodayLocalIsoDate,
} from '@/features/tools/age-calculator/engine';

export function AgeCalculatorTool() {
  const todayIso = getTodayLocalIsoDate();
  const [dob, setDob] = useState('');

  const output = dob ? calculateAge(dob, todayIso) : null;

  const handleReset = () => {
    setDob('');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="w-full max-w-xs space-y-2">
            <label
              htmlFor="age-dob-input"
              className="block text-sm font-semibold text-[var(--color-text)]"
            >
              Date of birth
            </label>
            <div className="relative flex items-center">
              <Calendar
                className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                id="age-dob-input"
                type="date"
                max={todayIso}
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] pl-10 pr-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={!dob}
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>

        {output && !output.ok && (
          <ToolStatusBanner variant="error" title="Invalid date" message={output.error} />
        )}
      </div>

      {output?.ok && (
        <div className="space-y-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              Exact Age
            </h2>
            {output.result.isBirthdayToday && (
              <Badge variant="success">Happy Birthday!</Badge>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Years</p>
              <p className="mt-1 text-3xl font-bold text-[var(--color-primary)]">
                {output.result.years}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Months</p>
              <p className="mt-1 text-3xl font-bold text-[var(--color-text)]">
                {output.result.months}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Days</p>
              <p className="mt-1 text-3xl font-bold text-[var(--color-text)]">
                {output.result.days}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <p className="text-xs text-[var(--color-text-muted)]">Total days lived</p>
              <p className="mt-1 text-xl font-bold text-[var(--color-text)]">
                {output.result.totalDays.toLocaleString()} days
              </p>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4">
              <Cake
                className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs text-[var(--color-text-muted)]">Next birthday</p>
                <p className="mt-1 text-base font-bold text-[var(--color-text)]">
                  {output.result.isBirthdayToday
                    ? 'Today!'
                    : `In ${output.result.daysUntilNextBirthday} ${
                        output.result.daysUntilNextBirthday === 1 ? 'day' : 'days'
                      } (${output.result.nextBirthdayIso})`}
                </p>
                {output.result.isLeapYearBirthday && (
                  <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                    Feb 29 leap-year birthday (observed Feb 28 in non-leap years).
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
