import { Wrench } from 'lucide-react';
import { Link } from 'react-router';
import { MainNav } from '@/components/navigation/MainNav';
import { SITE_CONFIG } from '@/config/site';

export function Header() {
  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-lg font-semibold tracking-tight text-[var(--color-text)]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-primary)] text-[var(--color-primary-foreground)]">
            <Wrench className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>{SITE_CONFIG.name}</span>
        </Link>
        <MainNav />
      </div>
    </header>
  );
}
