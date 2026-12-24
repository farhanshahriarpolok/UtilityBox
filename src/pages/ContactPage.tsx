import { Link } from 'react-router';

export function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Contact
        </h1>
        <p className="text-base text-[var(--color-text-muted)]">
          Feedback and support channels for UtilityBox.
        </p>
      </section>

      <section className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          Project Inquiries
        </h2>
        <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
          UtilityBox is currently in active early development. Dedicated contact and issue
          reporting channels will be published here once the initial utility suite is
          released.
        </p>
        <div className="pt-2">
          <Link
            to="/tools"
            className="inline-flex min-h-10 items-center rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            Browse All Tools
          </Link>
        </div>
      </section>
    </div>
  );
}
