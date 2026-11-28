import { useAdminKpis, useOnlineRiders, useOpenSos, useSosAlerts } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { KpiCard } from '@/components/KpiCard';
import { Skeleton } from '@/components/Skeleton';
import { LineChartCard } from '@/components/admin/LineChart';
import { LiveMap } from '@/components/admin/LiveMap';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockRiders } from '@boda/mock';
import { Download, Radio } from 'lucide-react';
import { Link } from 'react-router-dom';

const tripsSeries = [
  { name: 'Mon', trips: 420 },
  { name: 'Tue', trips: 510 },
  { name: 'Wed', trips: 480 },
  { name: 'Thu', trips: 560 },
  { name: 'Fri', trips: 620 },
  { name: 'Sat', trips: 710 },
  { name: 'Sun', trips: 540 },
];

export function DashboardPage() {
  const kpis = useAdminKpis();
  const online = useOnlineRiders();
  const openSos = useOpenSos();
  const allSos = useSosAlerts();

  const k = kpis.data;
  const moses = mockRiders.find((r) => r.plate === 'UBL 482K');
  const liveTrips = k?.tripsLive ?? 128;

  const feedItems = [
    {
      key: 'active',
      tone: 'danger' as const,
      title: 'Active',
      plate: 'UBL 482K',
      rider: 'Moses Okello',
      when: '2 min ago',
      place: 'Ntinda',
    },
    {
      key: 'resolved',
      tone: 'success' as const,
      title: 'Resolved',
      plate: '',
      rider: '',
      when: '',
      place: 'Wandegeya',
    },
  ];

  return (
    <AdminLayout>
      <PageHeader
        title="Good morning, Admin"
        subtitle="BodyBuddy · shared trips & panic"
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
            <KpiCard
              label="Live shared trips"
              value={liveTrips}
              trendLabel="↑12% vs yesterday"
            />
            <KpiCard
              label="Open panic alerts"
              value={k?.openSos ?? 2}
              trendLabel="Needs action"
              accent="danger"
              hideSpark
            />
            <KpiCard
              label="Yearly subscribers"
              value={k?.yearlySubscribers ?? 842}
              trendLabel="Pesapal"
            />
            <KpiCard
              label="Anomaly rate"
              value={k?.avgRiderScore ?? 4}
              trendLabel="% of live trips"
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
                subtitle="Kampala · routes BodyBuddy members are watching"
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
          <p className="px-4 pb-4 text-sm text-text-muted">{liveTrips.toLocaleString()} shared trips live</p>
        </Card>

        <Card>
          <CardHeader title="Panic feed" subtitle="Incident stream" />
          <ul className="space-y-3">
            {feedItems.map((item) => (
              <li key={item.key} className="rounded-md border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <Chip tone={item.tone} dot>
                    {item.title}
                  </Chip>
                  {item.plate ? (
                    <span className="text-xs font-semibold text-ink">{item.plate}</span>
                  ) : null}
                </div>
                {item.rider ? (
                  <p className="mt-2 font-semibold text-ink">
                    {item.rider} · {item.when} · {item.place}
                  </p>
                ) : (
                  <p className="mt-2 font-semibold text-ink">{item.place}</p>
                )}
              </li>
            ))}
            {(allSos.data ?? []).slice(0, 2).map((alert) => (
              <li key={alert.id} className="rounded-md border border-border p-3 text-sm text-text-muted">
                {alert.locationName} · {alert.status}
                {alert.riderId === moses?.id ? ` · ${moses.name}` : null}
              </li>
            ))}
            <Link to="/sos" className="inline-block text-sm font-semibold text-map-route">
              Open panic command center →
            </Link>
          </ul>
        </Card>
      </div>

      <div className="mt-6">
        <LineChartCard title="Trips this week" subtitle="Mon–Sun shared trips" data={tripsSeries} />
      </div>
    </AdminLayout>
  );
}
