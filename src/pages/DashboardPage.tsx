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
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { KpiCard } from '@/components/KpiCard';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { LineChartCard } from '@/components/admin/LineChart';
import { LiveMap } from '@/components/admin/LiveMap';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { downloadJson } from '@/lib/exportUtils';
import { useAuthStore } from '@/store/authStore';
import { Download, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';

function timeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const canAccess = useAuthStore((s) => s.canAccess);
  const toast = useToast();

  const canSeeSos = canAccess('sos');
  const canSeeAnalytics = canAccess('analytics');

  const kpis = useAdminKpis();
  const online = useOnlineRiders();
  const openSos = useOpenSos(canSeeSos);
  const allSos = useSosAlerts(canSeeSos);
  const series = useAnalyticsTripsSeries(canSeeAnalytics);

  const k = kpis.data;
  const liveTrips = k?.tripsLive ?? 0;
  const tripsSeries =
    series.data?.map((p) => ({ name: p.name, trips: p.trips ?? p.count ?? 0 })) ?? [];
  const sparkValues = tripsSeries.length > 1 ? tripsSeries.map((p) => p.trips) : undefined;

  const firstName = user?.name?.split(' ')[0] || 'Admin';
  const hasError = kpis.isError || online.isError || (canSeeSos && (openSos.isError || allSos.isError));

  const retryAll = () => {
    void kpis.refetch();
    void online.refetch();
    if (canSeeSos) {
      void openSos.refetch();
      void allSos.refetch();
    }
    if (canSeeAnalytics) {
      void series.refetch();
    }
  };

  const handleExport = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      kpis: k ?? null,
      onlineRidersCount: (online.data ?? []).length,
      openSosCount: (openSos.data ?? []).length,
      tripsSeries,
    };
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadJson(`bodybuddy-dashboard-${dateSlug}.json`, snapshot);
    toast.push({
      tone: 'success',
      title: 'Dashboard report exported',
      message: `Saved bodybuddy-dashboard-${dateSlug}.json`,
    });
  };

  return (
    <AdminLayout>
      <PageHeader
        title={`${timeGreeting()}, ${firstName}`}
        subtitle="BodyBuddy · live operations overview"
        actions={
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            onClick={handleExport}
            disabled={kpis.isLoading}
          >
            Export report
          </Button>
        }
      />

      {hasError ? (
        <ErrorBanner
          title="Some dashboard metrics failed to load"
          message={
            kpis.error?.message ||
            online.error?.message ||
            allSos.error?.message ||
            'Check your connection and retry.'
          }
          onRetry={retryAll}
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpis.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-36" />)
        ) : (
          <>
            <KpiCard
              label="Live shared trips"
              value={liveTrips}
              trendLabel="Active right now"
              spark={sparkValues}
              hideSpark={!sparkValues}
            />
            <KpiCard
              label="Open panic alerts"
              value={k?.openSos ?? 0}
              trendLabel={(k?.openSos ?? 0) > 0 ? 'Needs action' : 'All clear'}
              accent={(k?.openSos ?? 0) > 0 ? 'danger' : 'success'}
              hideSpark
            />
            <KpiCard
              label="Yearly subscribers"
              value={k?.yearlySubscribers ?? 0}
              trendLabel="Pesapal"
              hideSpark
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
            <CardHeader
              title="Live shared trips"
              subtitle="Online riders and active panic alerts"
            />
            <Chip tone="live" dot>
              <Radio className="h-3.5 w-3.5" aria-hidden />
              Live · {liveTrips} trips
            </Chip>
          </div>
          <LiveMap
            riders={online.data ?? []}
            sosAlerts={canSeeSos ? openSos.data ?? [] : []}
            liveCount={liveTrips}
            heightClass="h-96"
            className="rounded-none border-x-0 border-b-0"
          />
          <p className="px-4 py-3 text-sm text-text-muted">
            {(online.data ?? []).length} riders online · {k?.openSos ?? 0} open SOS
          </p>
        </Card>

        <Card>
          <CardHeader title="Panic feed" subtitle="Recent safety incidents" />
          {!canSeeSos ? (
            <p className="text-sm text-text-muted">
              SOS incident details require Safety Agent or Super Admin access.
            </p>
          ) : allSos.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : (
            <>
              <ul className="space-y-3">
                {(allSos.data ?? []).length === 0 ? (
                  <li className="rounded-md border border-border p-3 text-sm text-text-muted">
                    No SOS alerts recorded yet.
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
                          {alert.triggeredAt ? new Date(alert.triggeredAt).toLocaleString() : '—'}
                        </span>
                      </div>
                      <p className="mt-2 font-semibold text-ink">
                        {alert.passengerName ? `${alert.passengerName} · ` : ''}
                        {alert.locationName}
                      </p>
                    </li>
                  ))
                )}
              </ul>
              <Link
                to="/sos"
                className="mt-4 inline-block text-sm font-semibold text-map-route hover:underline"
              >
                Open panic command center →
              </Link>
            </>
          )}
        </Card>
      </div>

      {canSeeAnalytics ? (
        <div className="mt-6">
          {series.isLoading ? (
            <Skeleton className="h-72" />
          ) : series.isError ? (
            <ErrorBanner
              title="Failed to load trip series"
              message={series.error?.message}
              onRetry={() => void series.refetch()}
            />
          ) : tripsSeries.length === 0 ? (
            <Card>
              <CardHeader title="Trips over time" subtitle="Daily shared trip volume" />
              <EmptyState
                title="No trip history yet"
                description="Daily trip counts will appear here once trips are recorded."
              />
            </Card>
          ) : (
            <LineChartCard
              title="Trips over time"
              subtitle="Daily shared trip volume"
              data={tripsSeries}
            />
          )}
        </div>
      ) : null}
    </AdminLayout>
  );
}
