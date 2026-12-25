export function ToolRouteFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-sm text-[var(--color-text-muted)]"
    >
      Loading tool...
    </div>
  );
}
