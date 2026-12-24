import { NavLink } from 'react-router';
import { PRIMARY_NAV_ITEMS } from '@/config/navigation';

interface MainNavProps {
  orientation?: 'horizontal' | 'vertical';
  onNavigate?: () => void;
}

export function MainNav({ orientation = 'horizontal', onNavigate }: MainNavProps) {
  const isVertical = orientation === 'vertical';

  return (
    <nav
      aria-label={isVertical ? 'Mobile navigation' : 'Main navigation'}
      className={
        isVertical
          ? 'flex flex-col gap-1'
          : 'hidden items-center gap-1 md:flex'
      }
    >
      {PRIMARY_NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            [
              'inline-flex min-h-10 items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[var(--color-primary)] text-[var(--color-primary-foreground)]'
                : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-text)]',
            ].join(' ')
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  );
}
