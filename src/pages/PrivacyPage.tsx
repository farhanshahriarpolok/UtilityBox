export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Privacy Policy
        </h1>
        <p className="text-base text-[var(--color-text-muted)]">
          How UtilityBox approaches data handling in your browser.
        </p>
      </section>

      <section className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm leading-relaxed text-[var(--color-text-muted)] shadow-[var(--shadow-sm)]">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Client-Side Architecture
          </h2>
          <p>
            UtilityBox is built to run utility tools directly in your browser wherever
            practical, without requiring user accounts or a traditional backend database.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Local Preferences
          </h2>
          <p>
            Your selected display theme (light, dark, or system) is stored locally in your
            browser&apos;s <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs">localStorage</code>{' '}
            so your preference persists between visits.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Updates
          </h2>
          <p>
            This policy will be expanded as individual tools and hosting configurations
            are finalized.
          </p>
        </div>
      </section>
    </div>
  );
}
