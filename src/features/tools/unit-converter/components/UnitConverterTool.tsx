import { ArrowLeftRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ToolStatusBanner } from '@/components/tools/ToolStatusBanner';
import {
  convertUnitValue,
  getUnitCategory,
  UNIT_CATEGORIES,
  type UnitCategoryKey,
} from '@/features/tools/unit-converter/engine';

export function UnitConverterTool() {
  const [category, setCategory] = useState<UnitCategoryKey>('length');
  const [fromUnit, setFromUnit] = useState('m');
  const [toUnit, setToUnit] = useState('ft');
  const [inputValue, setInputValue] = useState('1');

  const activeCategory = getUnitCategory(category);

  const handleCategoryChange = (nextCat: UnitCategoryKey) => {
    const config = getUnitCategory(nextCat);
    setCategory(nextCat);
    setFromUnit(config.units[0]?.id ?? '');
    setToUnit(config.units[1]?.id ?? config.units[0]?.id ?? '');
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleReset = () => {
    setInputValue('1');
    setFromUnit(activeCategory.units[0]?.id ?? '');
    setToUnit(activeCategory.units[1]?.id ?? activeCategory.units[0]?.id ?? '');
  };

  const result = convertUnitValue(inputValue, category, fromUnit, toUnit);

  return (
    <div className="space-y-6">
      {/* Category Selector */}
      <div
        role="group"
        aria-label="Unit category"
        className="flex flex-wrap gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)]"
      >
        {UNIT_CATEGORIES.map((cat) => {
          const selected = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={selected}
              onClick={() => handleCategoryChange(cat.id)}
              className={[
                'inline-flex min-h-10 items-center rounded-lg border px-4 py-2 text-sm font-medium transition-colors',
                selected
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                  : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text)] hover:border-[var(--color-primary)]',
              ].join(' ')}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Converter Controls */}
      <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto_1fr] md:items-end">
          <div className="space-y-1.5">
            <label
              htmlFor="unit-input-value"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              Value
            </label>
            <input
              id="unit-input-value"
              type="text"
              inputMode="decimal"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter value..."
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="unit-from-select"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              From
            </label>
            <select
              id="unit-from-select"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
            >
              {activeCategory.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap units"
            title="Swap units"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] md:w-11"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="space-y-1.5">
            <label
              htmlFor="unit-to-select"
              className="block text-sm font-medium text-[var(--color-text)]"
            >
              To
            </label>
            <select
              id="unit-to-select"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-sm text-[var(--color-text)] focus:border-[var(--color-primary)] focus:outline-none"
            >
              {activeCategory.units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label} ({u.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {result.ok ? (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--color-text-muted)]">
                Converted result
              </p>
              <p className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
                {inputValue.trim()} {result.fromSymbol} ={' '}
                <span className="text-[var(--color-primary)]">
                  {result.formattedValue} {result.toSymbol}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        ) : (
          <ToolStatusBanner variant="error" title="Invalid input" message={result.error} />
        )}
      </div>
    </div>
  );
}
