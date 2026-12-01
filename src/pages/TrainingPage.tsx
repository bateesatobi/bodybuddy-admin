import { useTrainingModules } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Skeleton } from '@/components/Skeleton';
import { DataTable } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { createColumnHelper } from '@tanstack/react-table';
import { Mail } from 'lucide-react';

type CourseRow = { id: string; name: string; completion: string };

type RenewalRow = {
  id: string;
  rider: string;
  module: string;
  due: string;
  bucket: string;
};

const renewalHelper = createColumnHelper<RenewalRow>();

const renewalColumns = [
  renewalHelper.accessor('rider', { header: 'Rider' }),
  renewalHelper.accessor('module', { header: 'Module' }),
  renewalHelper.accessor('due', { header: 'Due' }),
  renewalHelper.accessor('bucket', {
    header: 'Status',
    cell: (c) => (
      <Chip
        tone={
          c.getValue() === 'Overdue' ? 'danger' : c.getValue() === 'Due 30 days' ? 'warning' : 'success'
        }
      >
        {c.getValue()}
      </Chip>
    ),
  }),
  renewalHelper.display({
    id: 'action',
    header: '',
    cell: () => (
      <Button size="sm" variant="outline" leftIcon={<Mail className="h-4 w-4" />}>
        Send reminder
      </Button>
    ),
  }),
];

export function TrainingPage() {
  const modules = useTrainingModules();
  const courses: CourseRow[] = (modules.data ?? []).map((m) => ({
    id: m.id,
    name: m.title,
    completion: `${m.duration_minutes} min`,
  }));

  return (
    <AdminLayout>
      <PageHeader title="Training and compliance" subtitle="Modules from database" />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {modules.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : courses.length === 0 ? (
          <Card>
            <p className="p-4 text-sm text-text-muted">
              No training modules yet. Create them via `/v1/admin/training/modules`.
            </p>
          </Card>
        ) : (
          courses.map((course) => (
            <Card key={course.id}>
              <CardHeader title={course.name} subtitle="Module duration" />
              <p className="text-3xl font-bold text-ink">{course.completion}</p>
            </Card>
          ))
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Chip tone="success">Certified</Chip>
        <Chip tone="warning">Due 30 days</Chip>
        <Chip tone="danger">Overdue</Chip>
      </div>

      <Card>
        <CardHeader title="Renewal queue" subtitle="Populate as riders complete modules" />
        <DataTable data={[] as RenewalRow[]} columns={renewalColumns} pageSize={6} />
      </Card>
    </AdminLayout>
  );
}
