import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Page Not Found</h1>
      <p className="text-[var(--color-text-muted)]">
        The page you requested could not be found.
      </p>
      <Link
        to="/"
        className="inline-flex items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-surface-muted)]"
      >
        Return Home
      </Link>
    </section>
  );
}
