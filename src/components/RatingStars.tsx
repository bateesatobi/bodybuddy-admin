import { cn } from '@/lib/utils';
import { Star } from 'lucide-react';

export function RatingStars({ value, className }: { value: number; className?: string }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-label={`Rating ${value} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = rounded >= i + 1;
        const half = !filled && rounded >= i + 0.5;
        return (
          <Star
            key={i}
            className={cn(
              'h-4 w-4',
              filled ? 'fill-star text-star' : half ? 'fill-star/50 text-star' : 'text-border',
            )}
          />
        );
      })}
      <span className="ml-1 text-sm font-medium text-ink">{value.toFixed(1)}</span>
    </span>
  );
}