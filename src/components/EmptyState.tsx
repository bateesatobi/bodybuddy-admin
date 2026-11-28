import { Button } from '@/components/Button';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
  className,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 py-12 text-center', className)}>
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-text-muted">
        {icon ?? <Inbox className="h-6 w-6" />}
      </span>
      <div>
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        {description ? <p className="mt-1 max-w-sm text-sm text-text-muted">{description}</p> : null}
      </div>
      {actionLabel && onAction ? (
        <Button variant="secondary" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}