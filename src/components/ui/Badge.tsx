import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'neutral' | 'primary' | 'success';
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<BadgeProps['variant']>, string> = {
  neutral:
    'border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]',
  primary:
    'border-transparent bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
  success:
    'border-transparent bg-[var(--color-success-soft)] text-[var(--color-success)]',
};

export function Badge({ children, variant = 'neutral', className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </span>
  );
}
