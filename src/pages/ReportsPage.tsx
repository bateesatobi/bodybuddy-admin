import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { DataTable } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { createColumnHelper } from '@tanstack/react-table';

type ReportCase = {
  id: string;
  title: string;
  severity: string;
  status: string;
};

const cases: ReportCase[] = [
  { id: '#R-210', title: 'No helmet', severity: 'High', status: 'Open' },
  { id: '#R-211', title: 'Unsafe riding', severity: 'Medium', status: 'In review' },
  { id: '#R-212', title: 'Plate mismatch', severity: 'High', status: 'Open' },
  { id: '#R-213', title: 'Late SOS response', severity: 'Low', status: 'Closed' },
];

const columnHelper = createColumnHelper<ReportCase>();

const columns = [
  columnHelper.accessor('id', { header: 'Case' }),
  columnHelper.accessor('title', { header: 'Issue' }),
  columnHelper.accessor('severity', {
    header: 'Severity',
    cell: (c) => (
      <Chip
        tone={
          c.getValue() === 'High' ? 'danger' : c.getValue() === 'Medium' ? 'warning' : 'neutral'
        }
      >
        {c.getValue()}
      </Chip>
    ),
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (c) => (
      <Chip tone={c.getValue() === 'Open' ? 'danger' : c.getValue() === 'In review' ? 'warning' : 'success'}>
        {c.getValue()}
      </Chip>
    ),
  }),
];

export function ReportsPage() {
  const openCount = cases.filter((c) => c.status === 'Open' || c.status === 'In review').length;

  return (
    <AdminLayout>
      <PageHeader title="Reports" subtitle={`${openCount} open`} />

      <Card>
        <CardHeader title="Rider cases" subtitle="Safety and compliance queue" />
        <DataTable data={cases} columns={columns} pageSize={6} />
      </Card>
    </AdminLayout>
  );
}