import {
  useAnalyticsBusiest,
  useAnalyticsOverview,
  useAnalyticsRatings,
  useAnalyticsSosByHour,
  useAnalyticsTripsSeries,
} from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { KpiCard } from '@/components/KpiCard';
import { Skeleton } from '@/components/Skeleton';
import { BarChartCard } from '@/components/admin/BarChart';
import { DonutChartCard } from '@/components/admin/DonutChart';
import { LineChartCard } from '@/components/admin/LineChart';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Download } from 'lucide-react';

export function AnalyticsPage() {
  const overview = useAnalyticsOverview();
  const series = useAnalyticsTripsSeries();
  const ratings = useAnalyticsRatings();
  const sosHour = useAnalyticsSosByHour();
  const busiest = useAnalyticsBusiest();

  const o = overview.data;
  const tripsPerDay =
    series.data?.map((p) => ({ name: p.name, trips: p.trips ?? p.count ?? 0 })) ?? [];
  const ratingMix =
    ratings.data?.mix?.map((p) => ({ name: p.name, value: p.value ?? p.count ?? 0 })) ?? [];
  const sosByHour =
    sosHour.data?.map((p) => ({ name: p.name, value: p.value ?? p.count ?? 0 })) ?? [];
  const areas = busiest.data?.map((p) => ({ name: p.name, value: p.value ?? 0 })) ?? [];

  return (
    <AdminLayout>
      <PageHeader
        title="Analytics"
        subtitle="Live stats from Supabase"
        actions={
          <Button variant="secondary" leftIcon={<Download className="h-4 w-4" />}>
            Download CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {overview.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <KpiCard
              label="Trips"
              value={(o?.trips_total ?? 0).toLocaleString()}
              trendLabel={`${o?.trips_completed ?? 0} completed`}
              hideSpark
            />
            <KpiCard label="SOS" value={o?.sos_total ?? 0} trendLabel="All time" hideSpark />
            <KpiCard
              label="Avg SOS response"
              value={o?.avg_sos_response ?? '—'}
              trendLabel="Target 2m"
              accent="success"
              hideSpark
            />
            <KpiCard
              label="Rides shared"
              value={`${o?.share_percent ?? 0}%`}
              trendLabel="Share mode trips"
              hideSpark
            />
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <LineChartCard
          title="Trips / day"
          subtitle="From database"
          data={tripsPerDay.length ? tripsPerDay : [{ name: '—', trips: 0 }]}
        />
        <DonutChartCard
          title="Rating mix"
          subtitle={`Avg ${ratings.data?.avg?.toFixed(1) ?? '0'} · ${ratings.data?.count ?? 0} reviews`}
          data={ratingMix.length ? ratingMix : [{ name: 'No data', value: 1 }]}
        />
        <BarChartCard
          title="SOS by hour"
          subtitle="Peak incident windows"
          data={sosByHour.length ? sosByHour : [{ name: '—', value: 0 }]}
        />
        <Card>
          <CardHeader title="Busiest areas" subtitle="Trip destinations" />
          <ul className="space-y-2">
            {(areas.length ? areas : [{ name: 'No trip data yet', value: 0 }]).map((area) => (
              <li
                key={area.name}
                className="flex items-center justify-between rounded-md bg-paper px-3 py-2 text-sm"
              >
                <span className="font-medium text-ink">{area.name}</span>
                <span className="font-semibold tabular-nums text-ink">{area.value}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </AdminLayout>
  );
}
