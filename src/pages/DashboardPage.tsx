import {
  useAdminKpis,
  useAnalyticsTripsSeries,
  useOnlineRiders,
  useOpenSos,
  useSosAlerts,
} from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { KpiCard } from '@/components/KpiCard';
import { Skeleton } from '@/components/Skeleton';
import { LineChartCard } from '@/components/admin/LineChart';
import { LiveMap } from '@/components/admin/LiveMap';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Download, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';

export function DashboardPage() {
  const kpis = useAdminKpis();
  const online = useOnlineRiders();
  const openSos = useOpenSos();
  const allSos = useSosAlerts();
  const series = useAnalyticsTripsSeries();

  const k = kpis.data;
  const liveTrips = k?.tripsLive ?? 0;
  const tripsSeries =
    series.data?.map((p) => ({ name: p.name, trips: p.trips ?? p.count ?? 0 })) ?? [];

  return (
    <AdminLayout>
      <PageHeader
        title="Good morning, Admin"
        subtitle="BodyBuddy · live data from Supabase"
        actions={
          <Button variant="secondary" leftIcon={<Download className="h-4 w-4" />}>
            Export report
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36" />)
        ) : (
          <>
            <KpiCard label="Live shared trips" value={liveTrips} trendLabel="From database" />
            <KpiCard
              label="Open panic alerts"
              value={k?.openSos ?? 0}
              trendLabel="Needs action"
              accent="danger"
              hideSpark
            />
            <KpiCard
              label="Yearly subscribers"
              value={k?.yearlySubscribers ?? 0}
              trendLabel="Pesapal"
            />
            <KpiCard
              label="Anomaly rate"
              value={`${k?.anomalyRate ?? 0}%`}
              trendLabel="% of all trips"
              accent="success"
              hideSpark
            />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2" padding="none">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <div>
              <CardHeader
                title="Live shared trips"
                subtitle="Online riders & open SOS from the API"
              />
            </div>
            <Chip tone="live" dot>
              <Radio className="h-3.5 w-3.5" />
              Live · {liveTrips} trips
            </Chip>
          </div>
          <LiveMap
            riders={online.data ?? []}
            sosAlerts={openSos.data ?? []}
            liveCount={liveTrips}
            heightClass="h-96"
            className="rounded-none border-x-0 border-b-0"
          />
          <p className="px-4 pb-4 text-sm text-text-muted">
            {(online.data ?? []).length} riders online · {(openSos.data ?? []).length} open SOS
          </p>
        </Card>

        <Card>
          <CardHeader title="Panic feed" subtitle="Incident stream" />
          <ul className="space-y-3">
            {(allSos.data ?? []).length === 0 ? (
              <li className="rounded-md border border-border p-3 text-sm text-text-muted">
                No SOS alerts yet
              </li>
            ) : (
              (allSos.data ?? []).slice(0, 5).map((alert) => (
                <li key={alert.id} className="rounded-md border border-border p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <Chip
                      tone={
                        alert.status === 'active' || alert.status === 'escalated'
                          ? 'danger'
                          : 'success'
                      }
                      dot
                    >
                      {alert.status}
                    </Chip>
                    <span className="text-xs text-text-muted">
                      {alert.triggeredAt ? new Date(alert.triggeredAt).toLocaleString() : ''}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold text-ink">{alert.locationName}</p>
                </li>
              ))
            )}
            <Link to="/sos" className="inline-block text-sm font-semibold text-map-route">
              Open panic command center →
            </Link>
          </ul>
        </Card>
      </div>

      <div className="mt-6">
        {series.isLoading ? (
          <Skeleton className="h-72" />
        ) : (
          <LineChartCard
            title="Trips over time"
            subtitle="From database"
            data={tripsSeries.length ? tripsSeries : [{ name: '—', trips: 0 }]}
          />
        )}
      </div>
    </AdminLayout>
  );
}
