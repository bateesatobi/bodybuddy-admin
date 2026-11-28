import { useRiders } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { RatingStars } from '@/components/RatingStars';
import { ScoreBar } from '@/components/ScoreBar';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Pencil } from 'lucide-react';

const weights = [
  { label: 'Ratings', value: '30%' },
  { label: 'Helmet', value: '25%' },
  { label: 'Training', value: '20%' },
  { label: 'Incidents', value: '25%' },
];

export function RiderPerformancePage() {
  const riders = useRiders();
  const names = ['Peter Ssemwogerere', 'Moses Okello', 'Brian Kato', 'Rizky Pratama'];
  const leaderboard = names
    .map((name) => riders.data?.find((r) => r.name === name))
    .filter(Boolean) as NonNullable<typeof riders.data>;

  const needsAttention = (riders.data ?? []).filter((r) => r.safetyScore > 0 && r.safetyScore < 80);

  return (
    <AdminLayout>
      <PageHeader title="Rider performance" subtitle="Leaderboard · Last 30 days" />

      <Card className="mb-6">
        <CardHeader title="Leaderboard" subtitle="Top riders by composite safety score" />
        <ol className="space-y-3">
          {leaderboard.map((rider, index) => (
            <li
              key={rider.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-ink">
                  {index + 1}
                </span>
                <div>
                  <p className="font-semibold text-ink">{rider.name}</p>
                  <p className="text-xs text-text-muted">
                    {rider.plate} · {rider.stage}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <ScoreBar score={rider.safetyScore} />
                <RatingStars value={rider.rating || 4.5} />
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Needs attention" subtitle="Low score or open incidents" />
          <ul className="space-y-3">
            {needsAttention.map((rider) => (
              <li key={rider.id} className="rounded-md border border-border p-3">
                <p className="font-semibold text-ink">{rider.name}</p>
                <p className="text-xs text-text-muted">
                  Score {rider.safetyScore} · {rider.incidents} incidents
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline">
                    Send warning
                  </Button>
                  <Button size="sm" variant="secondary">
                    Assign coaching
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader
            title="Score weights"
            subtitle="Composite safety score"
            action={
              <Button size="sm" variant="ghost" leftIcon={<Pencil className="h-4 w-4" />}>
                Edit weights
              </Button>
            }
          />
          <ul className="space-y-2">
            {weights.map((w) => (
              <li key={w.label} className="flex justify-between rounded-md bg-paper px-3 py-2 text-sm">
                <span className="font-medium text-ink">{w.label}</span>
                <span className="font-semibold text-ink">{w.value}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </AdminLayout>
  );
}