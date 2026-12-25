import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/Badge';
import { getCategoryById } from '@/config/tools';
import type { ToolDefinition } from '@/types/tool';

interface ToolCardProps {
  tool: ToolDefinition;
}

export function ToolCard({ tool }: ToolCardProps) {
  const Icon = tool.icon;
  const category = getCategoryById(tool.category);

  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="group flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-md)]"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          {category && <Badge variant="neutral">{category.label}</Badge>}
        </div>
        <div className="space-y-1.5">
          <h3 className="text-base font-semibold text-[var(--color-text)] transition-colors group-hover:text-[var(--color-primary)]">
            {tool.name}
          </h3>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
            {tool.description}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--color-border)] pt-3 text-xs font-medium">
        <span
          className={
            tool.status === 'ready'
              ? 'text-[var(--color-success)]'
              : 'text-[var(--color-text-muted)]'
          }
        >
          {tool.status === 'ready' ? 'Available' : 'Coming Soon'}
        </span>
        <span className="inline-flex items-center gap-1 text-[var(--color-primary)]">
          <span>Open tool</span>
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
