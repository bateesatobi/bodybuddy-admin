import { cn } from '@/lib/utils';

export function ScoreBar({ score, label }: { score: number; label?: string }) {
  const clamped = Math.max(0, Math.min(100, score));
  const tone =
    clamped >= 85 ? 'bg-success' : clamped >= 70 ? 'bg-primary' : clamped >= 50 ? 'bg-warning' : 'bg-danger';
  return (
    <div className="w-full">
      {label ? (
        <div className="mb-1 flex justify-between text-xs text-text-muted">
          <span>{label}</span>
          <span className="font-semibold text-ink">{clamped}</span>
        </div>
      ) : null}
      <div className="h-2 w-full overflow-hidden rounded-pill bg-paper">
        <div className={cn('h-full rounded-pill transition-all', tone)} style={{ width: `${clamped}%` }} />
      </div>
    </div>
  );
}