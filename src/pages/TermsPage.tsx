export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Terms of Use
        </h1>
        <p className="text-base text-[var(--color-text-muted)]">
          General guidelines for using the UtilityBox platform.
        </p>
      </section>

      <section className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm leading-relaxed text-[var(--color-text-muted)] shadow-[var(--shadow-sm)]">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Availability & Accuracy
          </h2>
          <p>
            UtilityBox is provided for general productivity and informational convenience.
            Always verify critical outputs (such as formatted data, unit conversions, or
            compressed files) before relying on them in production workflows.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Platform Changes
          </h2>
          <p>
            Tools and features are actively being developed and may be updated or refined
            across releases.
          </p>
        </div>
      </section>
    </div>
  );
}
