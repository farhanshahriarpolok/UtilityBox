export function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Terms of Use
        </h1>
        <p className="text-base text-[var(--color-text-muted)]">
          General terms governing the use of UtilityBox.
        </p>
      </section>

      <section className="space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-sm leading-relaxed text-[var(--color-text-muted)] shadow-[var(--shadow-sm)]">
        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            As-Is Service &amp; No Warranty
          </h2>
          <p>
            UtilityBox is provided on an &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo;
            basis, without warranties of any kind, express or implied.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            No Guarantee of Accuracy
          </h2>
          <p>
            While UtilityBox tools are tested for correctness, there is no guarantee of
            accuracy or completeness for any output. Always verify critical outputs
            independently before relying on them in production, legal, medical, or
            financial workflows.
          </p>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Platform Changes
          </h2>
          <p>
            Tools and features may be updated, modified, or discontinued at any time
            without prior notice.
          </p>
        </div>

        <p className="border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-text-muted)]">
          Disclaimer: These terms are informational and not legal advice; consult a
          qualified professional before public launch if required for your jurisdiction.
        </p>
      </section>
    </div>
  );
}
