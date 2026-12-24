import { Link } from 'react-router';
import { SITE_CONFIG } from '@/config/site';

export function HomePage() {
  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold tracking-tight">{SITE_CONFIG.name}</h1>
      <p className="max-w-2xl text-[var(--color-text-muted)]">
        {SITE_CONFIG.description}
      </p>
      <div>
        <Link
          to="/tools"
          className="inline-flex items-center rounded-md bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-opacity hover:opacity-90"
        >
          Browse All Tools
        </Link>
      </div>
    </section>
  );
}
