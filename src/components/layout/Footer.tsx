import { Link } from 'react-router';
import { FOOTER_NAV_ITEMS } from '@/config/navigation';
import { SITE_CONFIG } from '@/config/site';

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-[var(--color-text-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          &copy; {new Date().getFullYear()} {SITE_CONFIG.name}. {SITE_CONFIG.tagline}.
        </p>
        <nav aria-label="Footer navigation" className="flex items-center gap-4">
          {FOOTER_NAV_ITEMS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="transition-colors hover:text-[var(--color-text)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
