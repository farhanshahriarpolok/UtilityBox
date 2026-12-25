import { ArrowLeft, Clock } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { ToolPageLayout } from '@/components/tools/ToolPageLayout';
import { getToolBySlug } from '@/config/tools';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ToolPlaceholderPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;

  if (!tool) {
    return <NotFoundPage />;
  }

  return (
    <ToolPageLayout
      tool={tool}
      privacyNote="When released, this tool is planned to run client-side in your browser wherever practical."
    >
      <div className="space-y-5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8">
        <div className="flex items-start gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-4 text-sm text-[var(--color-text-muted)]">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
          <p>
            This tool is part of the planned UtilityBox MVP and is currently in the queue
            for implementation.
          </p>
        </div>

        <div>
          <Link
            to="/tools"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to All Tools</span>
          </Link>
        </div>
      </div>
    </ToolPageLayout>
  );
}
