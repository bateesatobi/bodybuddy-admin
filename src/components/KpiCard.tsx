import { Card } from '@/components/Card';
import { cn } from '@/lib/utils';
import { primitiveColors } from '@boda/tokens';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';

interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: number;
  trendLabel?: string;
  spark?: number[];
  accent?: 'default' | 'danger' | 'success';
  hideSpark?: boolean;
}

export function KpiCard({
  label,
  value,
  delta,
  trendLabel,
  spark,
  accent = 'default',
  hideSpark,
}: KpiCardProps) {
  const hasSpark = !hideSpark && Array.isArray(spark) && spark.length > 0;
  const data = hasSpark ? spark.map((v, i) => ({ i, v })) : [];
  const lineColor =
    accent === 'danger'
      ? primitiveColors.danger
      : accent === 'success'
        ? primitiveColors.success
        : primitiveColors.whatsappPrimary;

  return (
    <Card className="flex flex-col gap-2">
      <p className="text-sm font-medium text-text-muted">{label}</p>
      <div className="flex items-end justify-between gap-2">
        <p className="text-3xl font-bold tracking-tight text-ink">{value}</p>
        {trendLabel ? (
          <span
            className={cn(
              'text-xs font-semibold',
              accent === 'danger' && 'text-danger',
              accent === 'success' && 'text-success',
              accent === 'default' && 'text-text-muted',
            )}
          >
            {trendLabel}
          </span>
        ) : delta !== undefined ? (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-xs font-semibold',
              delta >= 0 ? 'text-success' : 'text-danger',
            )}
          >
            {delta >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
            {Math.abs(delta)}%
          </span>
        ) : null}
      </div>
      {hasSpark ? (
        <div className="h-10 w-full" role="img" aria-label={`${label} trend sparkline`}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <Line
                type="monotone"
                dataKey="v"
                stroke={lineColor}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : null}
    </Card>
  );
}
