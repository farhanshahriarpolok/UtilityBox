import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { ToolCard } from '@/components/common/ToolCard';
import { Badge } from '@/components/ui/Badge';
import { getToolsByCategory, TOOL_CATEGORIES } from '@/config/tools';

export function CategoriesPage() {
  return (
    <div className="space-y-10">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          Categories
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-text-muted)] sm:text-base">
          Explore UtilityBox tools organized across five core categories. Select a category
          to filter the full directory.
        </p>
      </section>

      <div className="space-y-8">
        {TOOL_CATEGORIES.map((category) => {
          const Icon = category.icon;
          const tools = getToolsByCategory(category.id);

          return (
            <section
              key={category.id}
              aria-labelledby={`category-${category.id}`}
              className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6"
            >
              <div className="flex flex-col gap-3 border-b border-[var(--color-border)] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2
                        id={`category-${category.id}`}
                        className="text-xl font-semibold text-[var(--color-text)]"
                      >
                        {category.label}
                      </h2>
                      <Badge variant="neutral">
                        {tools.length} {tools.length === 1 ? 'tool' : 'tools'}
                      </Badge>
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {category.description}
                    </p>
                  </div>
                </div>

                <Link
                  to={`/tools?category=${category.id}`}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <span>Filter in All Tools</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {tools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
