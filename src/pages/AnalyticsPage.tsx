import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { KpiCard } from '@/components/KpiCard';
import { BarChartCard } from '@/components/admin/BarChart';
import { DonutChartCard } from '@/components/admin/DonutChart';
import { LineChartCard } from '@/components/admin/LineChart';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Download } from 'lucide-react';

const tripsPerDay = [
  { name: 'Week 1', trips: 840 },
  { name: 'Week 2', trips: 910 },
  { name: 'Week 3', trips: 880 },
  { name: 'Week 4', trips: 960 },
];

const ratingMix = [
  { name: '5★', value: 62 },
  { name: '4★', value: 28 },
  { name: '3★', value: 7 },
  { name: '≤2★', value: 3 },
];

const sosByHour = [
  { name: '6h', value: 2 },
  { name: '9h', value: 5 },
  { name: '12h', value: 8 },
  { name: '15h', value: 6 },
  { name: '18h', value: 12 },
  { name: '21h', value: 4 },
];

const busiest = [
  { name: 'Ntinda', value: 420 },
  { name: 'Kampala Road', value: 390 },
  { name: 'Makerere', value: 310 },
  { name: 'Bugolobi', value: 260 },
];

export function AnalyticsPage() {
  return (
    <AdminLayout>
      <PageHeader
        title="Analytics"
        subtitle="Last 30 days"
        actions={
          <Button variant="secondary" leftIcon={<Download className="h-4 w-4" />}>
            Download CSV
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Trips" value="12,840" trendLabel="↑6% vs prior period" hideSpark />
        <KpiCard label="SOS" value={42} trendLabel="↓3 vs prior period" hideSpark />
        <KpiCard
          label="Avg SOS response"
          value="1m 40s"
          trendLabel="Target 2m"
          accent="success"
          hideSpark
        />
        <KpiCard label="Rides shared" value="38%" trendLabel="Share enabled trips" hideSpark />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <LineChartCard title="Trips / day" subtitle="Rolling 30 days" data={tripsPerDay} />
        <DonutChartCard title="Rating mix" subtitle="Passenger feedback" data={ratingMix} />
        <BarChartCard title="SOS by hour" subtitle="Peak incident windows" data={sosByHour} />
        <Card>
          <CardHeader title="Busiest areas" subtitle="Trip volume by stage" />
          <ul className="space-y-2">
            {busiest.map((area) => (
              <li key={area.name} className="flex items-center justify-between rounded-md bg-paper px-3 py-2 text-sm">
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