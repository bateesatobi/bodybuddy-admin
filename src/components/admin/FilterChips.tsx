import { cn } from '@/lib/utils';

export function FilterChips({
  options,
  value,
  onChange,
  className,
}: {
  options: string[];
  value: string;
  onChange: (next: string) => void;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={cn(
              'min-h-touch rounded-pill border px-4 text-sm font-semibold transition-colors',
              active
                ? 'border-primary bg-primary text-onPrimary'
                : 'border-border bg-surface-elevated text-ink hover:border-ink',
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}