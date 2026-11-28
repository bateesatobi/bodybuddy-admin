import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { DataTable } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { createColumnHelper } from '@tanstack/react-table';
import { Mail } from 'lucide-react';

type CourseRow = { name: string; completion: string };

const courses: CourseRow[] = [
  { name: 'Road safety', completion: '92%' },
  { name: 'First aid', completion: '81%' },
  { name: 'Conduct', completion: '74%' },
  { name: 'Helmet checks', completion: '88%' },
];

type RenewalRow = {
  id: string;
  rider: string;
  module: string;
  due: string;
  bucket: string;
};

const renewals: RenewalRow[] = [
  { id: '1', rider: 'Isaac Okello', module: 'Road safety', due: 'Dec 12', bucket: 'Certified' },
  { id: '2', rider: 'Sam Mugisha', module: 'First aid', due: 'In 18 days', bucket: 'Due 30 days' },
  { id: '3', rider: 'Brian Kato', module: 'Helmet checks', due: 'Oct 3', bucket: 'Overdue' },
];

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
  return (
    <AdminLayout>
      <PageHeader title="Training and compliance" subtitle="Mandatory safety modules" />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {courses.map((course) => (
          <Card key={course.name}>
            <CardHeader title={course.name} subtitle="Fleet completion" />
            <p className="text-3xl font-bold text-ink">{course.completion}</p>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Chip tone="success">Certified</Chip>
        <Chip tone="warning">Due 30 days</Chip>
        <Chip tone="danger">Overdue</Chip>
      </div>

      <Card>
        <CardHeader title="Renewal queue" subtitle="Upcoming and overdue modules" />
        <DataTable data={renewals} columns={renewalColumns} pageSize={6} />
      </Card>
    </AdminLayout>
  );
}