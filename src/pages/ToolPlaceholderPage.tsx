import { ArrowLeft, Clock } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { getCategoryById, getToolBySlug } from '@/config/tools';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ToolPlaceholderPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;

  if (!tool) {
    return <NotFoundPage />;
  }

  const Icon = tool.icon;
  const category = getCategoryById(tool.category);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/tools"
        className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Back to All Tools</span>
      </Link>

      <section className="space-y-6 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {category && <Badge variant="neutral">{category.label}</Badge>}
            <Badge variant="primary">Coming Soon</Badge>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            {tool.name}
          </h1>
          <p className="text-base leading-relaxed text-[var(--color-text-muted)]">
            {tool.description}
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-sm text-[var(--color-text-muted)]">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          <p>
            This tool is part of the planned UtilityBox MVP and is currently in the queue
            for implementation. When released, it will be available here for client-side use.
          </p>
        </div>

        <div>
          <Link
            to="/tools"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to All Tools</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
