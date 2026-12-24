import { SearchX } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { SearchInput } from '@/components/common/SearchInput';
import { ToolCard } from '@/components/common/ToolCard';
import { filterTools, isValidCategoryId, TOOL_CATEGORIES } from '@/config/tools';
import type { ToolCategoryId } from '@/types/tool';

export function ToolsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const rawCategory = searchParams.get('category') ?? 'all';
  const selectedCategory: ToolCategoryId | 'all' = isValidCategoryId(rawCategory)
    ? rawCategory
    : 'all';

  const filteredTools = filterTools(query, selectedCategory);
  const hasActiveFilters = query.trim().length > 0 || selectedCategory !== 'all';

  const updateParams = (
    nextQuery: string,
    nextCategory: ToolCategoryId | 'all',
    replace: boolean,
  ) => {
    const params = new URLSearchParams();
    if (nextQuery) {
      params.set('q', nextQuery);
    }
    if (nextCategory !== 'all') {
      params.set('category', nextCategory);
    }
    setSearchParams(params, { replace });
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: false });
  };

  return (
    <div className="space-y-8">
      <section className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)]">
          All Tools
        </h1>
        <p className="max-w-2xl text-sm text-[var(--color-text-muted)] sm:text-base">
          Browse and filter all UtilityBox tools by name, description, or category.
        </p>
      </section>

      {/* Search & Category Filters */}
      <section
        aria-label="Filter tools"
        className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-5"
      >
        <SearchInput
          id="directory-tool-search"
          value={query}
          onChange={(nextQuery) => updateParams(nextQuery, selectedCategory, true)}
          placeholder="Search by tool name or description..."
          ariaLabel="Filter tools by name or description"
        />

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
          <button
            type="button"
            onClick={() => updateParams(query, 'all', false)}
            aria-pressed={selectedCategory === 'all'}
            className={[
              'inline-flex min-h-10 items-center rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors',
              selectedCategory === 'all'
                ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]',
            ].join(' ')}
          >
            All Categories
          </button>

          {TOOL_CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => updateParams(query, category.id, false)}
                aria-pressed={isSelected}
                className={[
                  'inline-flex min-h-10 items-center rounded-lg border px-3.5 py-1.5 text-sm font-medium transition-colors',
                  isSelected
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                    : 'border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]',
                ].join(' ')}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--color-text-muted)]">
        <p>
          Showing <span className="font-semibold text-[var(--color-text)]">{filteredTools.length}</span>{' '}
          {filteredTools.length === 1 ? 'tool' : 'tools'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex min-h-9 items-center rounded-md px-2.5 py-1 text-sm font-medium text-[var(--color-primary)] transition-colors hover:bg-[var(--color-primary-soft)]"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Tool Grid or Empty State */}
      {filteredTools.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTools.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)] px-6 py-12 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]">
            <SearchX className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-text)]">
            No matching tools found
          </h2>
          <p className="mt-1 max-w-md text-sm text-[var(--color-text-muted)]">
            No tools matched your current search or category filter. Try another keyword or
            reset the filters to view all tools.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
