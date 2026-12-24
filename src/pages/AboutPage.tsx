import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { TOOLS } from '@/config/tools';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          About UtilityBox
        </h1>
        <p className="text-base leading-relaxed text-[var(--color-text-muted)]">
          UtilityBox is an all-in-one online utility platform built to bring everyday
          formatting, conversion, text, and image tools into a single, consistent
          interface.
        </p>
      </section>

      <section className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <h2 className="text-lg font-semibold text-[var(--color-text)]">
          Design Principles
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-[var(--color-text-muted)]">
          <li>
            <span className="font-medium text-[var(--color-text)]">Client-side first:</span>{' '}
            Tools are designed to process inputs directly in your browser wherever practical.
          </li>
          <li>
            <span className="font-medium text-[var(--color-text)]">Focused workflows:</span>{' '}
            Each utility is scoped to do one job clearly without clutter.
          </li>
          <li>
            <span className="font-medium text-[var(--color-text)]">Accessible & responsive:</span>{' '}
            Built with semantic HTML, keyboard navigation, and light/dark theme support.
          </li>
        </ul>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)]">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-[var(--color-text)]">
            Planned MVP Suite
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            {TOOLS.length} core utilities are currently scheduled for the initial release.
          </p>
        </div>
        <Link
          to="/tools"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
        >
          <span>View All Tools</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
