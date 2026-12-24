import {
  useAnalyticsBusiest,
  useAnalyticsOverview,
  useAnalyticsRatings,
  useAnalyticsSosByHour,
  useAnalyticsTripsSeries,
} from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { KpiCard } from '@/components/KpiCard';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { BarChartCard } from '@/components/admin/BarChart';
import { DonutChartCard } from '@/components/admin/DonutChart';
import { LineChartCard } from '@/components/admin/LineChart';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { downloadCsv } from '@/lib/exportUtils';
import { Download } from 'lucide-react';

export function AnalyticsPage() {
  const overview = useAnalyticsOverview();
  const series = useAnalyticsTripsSeries();
  const ratings = useAnalyticsRatings();
  const sosHour = useAnalyticsSosByHour();
  const busiest = useAnalyticsBusiest();
  const toast = useToast();

  const o = overview.data;
  const tripsPerDay =
    series.data?.map((p) => ({ name: p.name, trips: p.trips ?? p.count ?? 0 })) ?? [];
  const ratingMix =
    ratings.data?.mix?.map((p) => ({ name: p.name, value: p.value ?? p.count ?? 0 })) ?? [];
  const sosByHour =
    sosHour.data?.map((p) => ({ name: p.name, value: p.value ?? p.count ?? 0 })) ?? [];
  const areas = busiest.data?.map((p) => ({ name: p.name, value: p.value ?? 0 })) ?? [];

  const hasError =
    overview.isError || series.isError || ratings.isError || sosHour.isError || busiest.isError;

  const retryAll = () => {
    void overview.refetch();
    void series.refetch();
    void ratings.refetch();
    void sosHour.refetch();
    void busiest.refetch();
  };

  const handleExportCsv = () => {
    const csvRows: Array<Array<unknown>> = [];
    if (o) {
      csvRows.push(['Overview', 'Trips total', o.trips_total]);
      csvRows.push(['Overview', 'Trips completed', o.trips_completed]);
      csvRows.push(['Overview', 'SOS total', o.sos_total]);
      csvRows.push(['Overview', 'Average rating', o.avg_rating]);
      csvRows.push(['Overview', 'Share percent', `${o.share_percent}%`]);
      csvRows.push(['Overview', 'Avg SOS response', o.avg_sos_response]);
    }
    for (const pt of tripsPerDay) {
      csvRows.push(['Trips per day', pt.name, pt.trips]);
    }
    for (const r of ratingMix) {
      csvRows.push(['Rating mix', r.name, r.value]);
    }
    for (const s of sosByHour) {
      csvRows.push(['SOS by hour', s.name, s.value]);
    }
    for (const a of areas) {
      csvRows.push(['Busiest area', a.name, a.value]);
    }

    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadCsv(`bodybuddy-analytics-${dateSlug}.csv`, ['Section', 'Label', 'Value'], csvRows);
    toast.push({
      tone: 'success',
      title: 'Analytics CSV downloaded',
      message: `Saved bodybuddy-analytics-${dateSlug}.csv`,
    });
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Analytics"
        subtitle="Operational trends, safety response times, and rider ratings"
        actions={
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            disabled={overview.isLoading}
            onClick={handleExportCsv}
          >
            Download CSV
          </Button>
        }
      />

      {hasError ? (
        <ErrorBanner
          title="Some analytics charts failed to load"
          message={
            overview.error?.message ||
            series.error?.message ||
            ratings.error?.message ||
            sosHour.error?.message ||
            busiest.error?.message
          }
          onRetry={retryAll}
        />
      ) : null}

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
        {series.isLoading ? (
          <Skeleton className="h-72" />
        ) : tripsPerDay.length > 0 ? (
          <LineChartCard
            title="Trips / day"
            subtitle="Daily trip count (last 30 days)"
            data={tripsPerDay}
          />
        ) : (
          <Card>
            <CardHeader title="Trips / day" subtitle="Daily trip count (last 30 days)" />
            <EmptyState
              title="No trip trend data yet"
              description="Daily trip volumes will appear here once trips are recorded."
            />
          </Card>
        )}

        {ratings.isLoading ? (
          <Skeleton className="h-72" />
        ) : ratingMix.length > 0 ? (
          <DonutChartCard
            title="Rating mix"
            subtitle={`Avg ${ratings.data?.avg?.toFixed(1) ?? '0'} · ${ratings.data?.count ?? 0} reviews`}
            data={ratingMix}
          />
        ) : (
          <Card>
            <CardHeader
              title="Rating mix"
              subtitle={`${ratings.data?.count ?? 0} reviews`}
            />
            <EmptyState
              title="No ratings yet"
              description="Rating distribution will appear here once riders receive passenger reviews."
            />
          </Card>
        )}

        {sosHour.isLoading ? (
          <Skeleton className="h-72" />
        ) : sosByHour.length > 0 ? (
          <BarChartCard
            title="SOS by hour"
            subtitle="Peak incident windows"
            data={sosByHour}
          />
        ) : (
          <Card>
            <CardHeader title="SOS by hour" subtitle="Peak incident windows" />
            <EmptyState
              title="No SOS incidents recorded"
              description="Hourly SOS alert volume will appear here if alerts are triggered."
            />
          </Card>
        )}

        <Card>
          <CardHeader title="Busiest areas" subtitle="Top trip destinations" />
          {busiest.isLoading ? (
            <Skeleton className="h-48" />
          ) : areas.length === 0 ? (
            <EmptyState
              title="No destination data yet"
              description="Top destinations will appear here as trips are completed."
            />
          ) : (
            <ul className="space-y-2">
              {areas.map((area) => (
                <li
                  key={area.name}
                  className="flex items-center justify-between rounded-md bg-paper px-3 py-2 text-sm"
                >
                  <span className="font-medium text-ink">{area.name}</span>
                  <span className="font-semibold tabular-nums text-ink">{area.value}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
