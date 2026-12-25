import { AlertCircle, AlertTriangle, CheckCircle2, Info, Loader2 } from 'lucide-react';

export type StatusBannerVariant =
  | 'info'
  | 'processing'
  | 'success'
  | 'warning'
  | 'error';

interface ToolStatusBannerProps {
  variant: StatusBannerVariant;
  title?: string;
  message: string;
}

const VARIANT_STYLES: Record<
  StatusBannerVariant,
  { container: string; iconClass: string; Icon: typeof Info }
> = {
  info: {
    container:
      'border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)]',
    iconClass: 'text-[var(--color-primary)]',
    Icon: Info,
  },
  processing: {
    container:
      'border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] text-[var(--color-text)]',
    iconClass: 'text-[var(--color-primary)] animate-spin',
    Icon: Loader2,
  },
  success: {
    container:
      'border-[var(--color-success)]/30 bg-[var(--color-success-soft)] text-[var(--color-text)]',
    iconClass: 'text-[var(--color-success)]',
    Icon: CheckCircle2,
  },
  warning: {
    container:
      'border-amber-500/40 bg-amber-500/10 text-[var(--color-text)]',
    iconClass: 'text-amber-600 dark:text-amber-400',
    Icon: AlertTriangle,
  },
  error: {
    container:
      'border-red-500/40 bg-red-500/10 text-[var(--color-text)]',
    iconClass: 'text-red-600 dark:text-red-400',
    Icon: AlertCircle,
  },
};

export function ToolStatusBanner({ variant, title, message }: ToolStatusBannerProps) {
  const { container, iconClass, Icon } = VARIANT_STYLES[variant];
  const role = variant === 'error' ? 'alert' : 'status';

  return (
    <div
      role={role}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${container}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconClass}`} aria-hidden="true" />
      <div className="space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <p className="text-[var(--color-text-muted)]">{message}</p>
      </div>
    </div>
  );
}
