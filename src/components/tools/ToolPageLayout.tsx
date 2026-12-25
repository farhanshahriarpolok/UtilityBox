import { ChevronRight, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ToolCard } from '@/components/common/ToolCard';
import { Badge } from '@/components/ui/Badge';
import { getCategoryById, TOOLS } from '@/config/tools';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import type { ToolDefinition } from '@/types/tool';

interface ToolPageLayoutProps {
  tool: ToolDefinition;
  instructions?: readonly string[];
  privacyNote?: string;
  children: ReactNode;
}

export function ToolPageLayout({
  tool,
  instructions,
  privacyNote = 'Files are processed locally in your browser. Nothing is uploaded to a server.',
  children,
}: ToolPageLayoutProps) {
  useDocumentTitle(`${tool.name} — UtilityBox`, tool.description);

  const Icon = tool.icon;
  const category = getCategoryById(tool.category);
  const relatedTools = TOOLS.filter((candidate) => candidate.slug !== tool.slug)
    .sort((a, b) => Number(b.category === tool.category) - Number(a.category === tool.category))
    .slice(0, 3);

  return (
    <div className="space-y-10">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-[var(--color-text-muted)]">
        <Link to="/" className="transition-colors hover:text-[var(--color-text)]">
          Home
        </Link>
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <Link to="/tools" className="transition-colors hover:text-[var(--color-text)]">
          All Tools
        </Link>
        {category && (
          <>
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            <Link
              to={`/tools?category=${category.id}`}
              className="transition-colors hover:text-[var(--color-text)]"
            >
              {category.label}
            </Link>
          </>
        )}
        <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="font-medium text-[var(--color-text)]" aria-current="page">
          {tool.name}
        </span>
      </nav>

      {/* Tool Header */}
      <section className="space-y-4 border-b border-[var(--color-border)] pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {category && <Badge variant="neutral">{category.label}</Badge>}
            <Badge variant={tool.status === 'ready' ? 'success' : 'primary'}>
              {tool.status === 'ready' ? 'Available' : 'Coming Soon'}
            </Badge>
          </div>
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text)] sm:text-3xl">
            {tool.name}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-[var(--color-text-muted)]">
            {tool.description}
          </p>
        </div>
      </section>

      {/* Main Tool Workspace */}
      <section aria-label={`${tool.name} workspace`}>{children}</section>

      {/* Guidance & Privacy */}
      <section className="grid gap-6 md:grid-cols-2">
        {instructions && instructions.length > 0 && (
          <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              How it works
            </h2>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--color-text-muted)]">
              {instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        <div className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--color-success)]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--color-text)]">
              Browser-Based Processing
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
            {privacyNote}
          </p>
        </div>
      </section>

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section aria-labelledby="related-tools-heading" className="space-y-4">
          <h2
            id="related-tools-heading"
            className="text-xl font-bold tracking-tight text-[var(--color-text)]"
          >
            Related Tools
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedTools.map((related) => (
              <ToolCard key={related.id} tool={related} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
