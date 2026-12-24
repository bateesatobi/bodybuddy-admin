import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { Input } from '@/components/Input';
import { KpiCard } from '@/components/KpiCard';
import { RatingStars } from '@/components/RatingStars';
import { ScoreBar } from '@/components/ScoreBar';
import { Skeleton } from '@/components/Skeleton';
import { BarChartCard } from '@/components/admin/BarChart';
import { DonutChartCard } from '@/components/admin/DonutChart';
import { LineChartCard } from '@/components/admin/LineChart';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';

export function DevGalleryPage() {
  return (
    <AdminLayout>
      <PageHeader title="Dev gallery" subtitle="Component preview · /dev/gallery" />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader title="Buttons & chips" />
          <div className="flex flex-wrap gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="danger">Danger</Button>
            <Chip tone="live" dot>
              Live
            </Chip>
          </div>
        </Card>
        <Card>
          <CardHeader title="Inputs" />
          <Input label="Search" placeholder="UAX 000A" />
        </Card>
        <KpiCard label="Sample KPI" value={1284} delta={3} spark={[10, 14, 12, 18, 22]} />
        <Card>
          <CardHeader title="Avatar & ratings" />
          <Avatar name="Sample Rider" />
          <RatingStars value={4.8} className="mt-3" />
          <ScoreBar score={92} label="Safety" />
        </Card>
        <EmptyState title="No data" description="Gallery empty state" />
        <Skeleton className="h-24" />
        <BarChartCard title="Bar" data={[{ name: 'A', value: 10 }]} />
        <LineChartCard title="Line" data={[{ name: 'M', trips: 12 }]} />
        <DonutChartCard title="Donut" data={[{ name: 'X', value: 5 }]} />
      </div>
    </AdminLayout>
  );
}
