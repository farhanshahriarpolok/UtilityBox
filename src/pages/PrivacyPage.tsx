export function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Privacy Policy
        </h1>
        <p className="text-base text-[var(--color-text-muted)]">
          How UtilityBox handles data locally in your browser.
        </p>
      </section>

      <section className="space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm leading-relaxed text-[var(--color-text-muted)] shadow-[var(--shadow-sm)]">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Client-Side Processing
          </h2>
          <p>
            UtilityBox runs all eight utility tools locally in your web browser. Images,
            text, JSON payloads, QR inputs, and calculation values are not uploaded to a
            UtilityBox backend server, and no user accounts are required.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Analytics, Cookies &amp; Local Storage
          </h2>
          <p>
            UtilityBox does not use third-party analytics, tracking scripts, or cookies.
            Only your display theme preference (<code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs">utilitybox-theme</code>)
            is stored in your browser&apos;s <code className="rounded bg-[var(--color-surface-muted)] px-1.5 py-0.5 text-xs">localStorage</code>.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Hosting &amp; Policy Updates
          </h2>
          <p>
            Standard HTTP request metadata may be processed by the static hosting provider
            (such as Cloudflare Pages). If future features add analytics or server-side
            processing, this policy will be updated accordingly.
          </p>
        </div>

        <p className="border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-text-muted)]">
          Disclaimer: This policy is informational and not legal advice; consult a
          qualified professional before public launch if required for your jurisdiction.
        </p>
      </section>
    </div>
  );
}
