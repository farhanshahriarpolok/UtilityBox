import { Wrench } from 'lucide-react';
import { Link } from 'react-router';
import { FOOTER_LEGAL_LINKS, FOOTER_PLATFORM_LINKS } from '@/config/navigation';
import { SITE_CONFIG } from '@/config/site';
import { TOOL_CATEGORIES } from '@/config/tools';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-base font-bold text-[var(--color-text)]"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
                <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>{SITE_CONFIG.name}</span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[var(--color-text-muted)]">
              {SITE_CONFIG.description}
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold tracking-wider text-[var(--color-text)] uppercase">
              Platform
            </h2>
            <ul className="space-y-2 text-sm">
              {FOOTER_PLATFORM_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold tracking-wider text-[var(--color-text)] uppercase">
              Categories
            </h2>
            <ul className="space-y-2 text-sm">
              {TOOL_CATEGORIES.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`/tools?category=${category.id}`}
                    className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
                  >
                    {category.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold tracking-wider text-[var(--color-text)] uppercase">
              Legal
            </h2>
            <ul className="space-y-2 text-sm">
              {FOOTER_LEGAL_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-text)]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {currentYear} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p>Client-side utility tools designed for everyday speed and simplicity.</p>
        </div>
      </div>
    </footer>
  );
}
