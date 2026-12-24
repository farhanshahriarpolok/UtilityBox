import { ArrowRight, Laptop, LockKeyhole, Sparkles } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { SearchInput } from '@/components/common/SearchInput';
import { ToolCard } from '@/components/common/ToolCard';
import { Badge } from '@/components/ui/Badge';
import { getToolsByCategory, TOOL_CATEGORIES, TOOLS } from '@/config/tools';

const HIGHLIGHTS = [
  {
    title: 'Client-Side Processing',
    description:
      'Designed so tools run directly in your browser wherever practical, avoiding unnecessary server round-trips.',
    icon: Laptop,
  },
  {
    title: 'No Account Required',
    description:
      'Open a tool and get started right away without creating an account or signing in.',
    icon: LockKeyhole,
  },
  {
    title: 'Focused & Practical',
    description:
      'Clean, distraction-free interfaces tailored for students, developers, freelancers, and everyday tasks.',
    icon: Sparkles,
  },
] as const;

export function HomePage() {
  const [heroQuery, setHeroQuery] = useState('');
  const navigate = useNavigate();

  const handleHeroSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      navigate(`/tools?q=${encodeURIComponent(trimmed)}`);
      return;
    }
    navigate('/tools');
  };

  return (
    <div className="space-y-16">
      {/* Hero Section */}
      <section className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-10 shadow-[var(--shadow-sm)] sm:px-10 sm:py-14">
        <div className="mx-auto max-w-3xl space-y-6 text-center">
          <Badge variant="primary">Browser-Based Utility Suite</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[var(--color-text)] sm:text-4xl lg:text-5xl">
            Everyday utility tools, fast and right in your browser.
          </h1>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-[var(--color-text-muted)] sm:text-lg">
            UtilityBox brings together practical image, text, developer, converter, and
            productivity tools in one clean, responsive workspace.
          </p>

          <form
            onSubmit={handleHeroSearch}
            className="mx-auto flex max-w-xl flex-col gap-3 pt-2 sm:flex-row"
          >
            <SearchInput
              id="hero-tool-search"
              value={heroQuery}
              onChange={setHeroQuery}
              placeholder="Search tools (e.g. JSON, image, QR, unit)..."
              ariaLabel="Search UtilityBox tools"
              className="flex-1"
            />
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-5 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              <span>Search</span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              to="/tools"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-5 py-2.5 text-sm font-medium text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <span>Explore All Tools</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/categories"
              className="inline-flex min-h-11 items-center rounded-lg px-4 py-2.5 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
            >
              Browse Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Popular Tools */}
      <section aria-labelledby="popular-tools-heading" className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1">
            <h2
              id="popular-tools-heading"
              className="text-2xl font-bold tracking-tight text-[var(--color-text)]"
            >
              Popular Tools
            </h2>
            <p className="text-sm text-[var(--color-text-muted)]">
              Explore the 8 core utilities planned for the UtilityBox MVP.
            </p>
          </div>
          <Link
            to="/tools"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)] hover:underline"
          >
            <span>View all {TOOLS.length} tools</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOOLS.map((tool) => (
            <ToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="categories-heading" className="space-y-6">
        <div className="space-y-1">
          <h2
            id="categories-heading"
            className="text-2xl font-bold tracking-tight text-[var(--color-text)]"
          >
            Categories
          </h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Jump directly to tools grouped by workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOL_CATEGORIES.map((category) => {
            const Icon = category.icon;
            const count = getToolsByCategory(category.id).length;

            return (
              <Link
                key={category.id}
                to={`/tools?category=${category.id}`}
                className="group flex flex-col justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] transition-all hover:border-[var(--color-primary)] hover:shadow-[var(--shadow-md)]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-surface-muted)] text-[var(--color-primary)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <Badge variant="neutral">
                      {count} {count === 1 ? 'tool' : 'tools'}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                      {category.label}
                    </h3>
                    <p className="text-sm text-[var(--color-text-muted)]">
                      {category.description}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why UtilityBox */}
      <section
        aria-labelledby="why-utilitybox-heading"
        className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[var(--shadow-sm)] sm:p-8"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <h2
              id="why-utilitybox-heading"
              className="text-2xl font-bold tracking-tight text-[var(--color-text)]"
            >
              Why UtilityBox
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-text-muted)]">
              Browser-based utility tools let you handle quick formatting, conversion, and
              image tasks without installing desktop software or juggling scattered sites.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="space-y-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] p-5"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-success-soft)] text-[var(--color-success)]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-semibold text-[var(--color-text)]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-5">
            <p className="text-sm text-[var(--color-text-muted)]">
              Ready to browse the full directory?
            </p>
            <Link
              to="/tools"
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-[var(--color-primary-foreground)] transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              <span>Explore All Tools</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
