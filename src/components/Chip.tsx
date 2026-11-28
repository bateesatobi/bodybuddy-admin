import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

type ChipTone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary' | 'live';

const toneClass: Record<ChipTone, string> = {
  neutral: 'bg-paper text-ink border-border',
  success: 'bg-success-bg text-success border-success/20',
  warning: 'bg-warning-bg text-warning border-warning/20',
  danger: 'bg-danger-bg text-danger-fg border-danger/20',
  primary: 'bg-primary-soft text-ink border-primary/30',
  live: 'bg-success-bg text-success border-success/30',
};

export function Chip({
  tone = 'neutral',
  className,
  children,
  dot,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: ChipTone; dot?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex min-h-6 items-center gap-1.5 rounded-pill border px-2.5 py-0.5 text-xs font-semibold',
        toneClass[tone],
        className,
      )}
      {...props}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}