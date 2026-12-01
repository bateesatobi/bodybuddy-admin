import { useReports } from '@/api/hooks';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Skeleton } from '@/components/Skeleton';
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
      <Chip
        tone={
          c.getValue() === 'Open' ? 'danger' : c.getValue() === 'In review' ? 'warning' : 'success'
        }
      >
        {c.getValue()}
      </Chip>
    ),
  }),
];

export function ReportsPage() {
  const reports = useReports();
  const cases = (reports.data ?? []) as ReportCase[];
  const openCount = cases.filter((c) => c.status === 'Open' || c.status === 'In review').length;

  return (
    <AdminLayout>
      <PageHeader title="Reports" subtitle={`${openCount} open · from database`} />

      <Card>
        <CardHeader title="Rider cases" subtitle="Safety and compliance queue" />
        {reports.isLoading ? (
          <Skeleton className="h-48" />
        ) : cases.length === 0 ? (
          <p className="p-4 text-sm text-text-muted">No reports filed yet.</p>
        ) : (
          <DataTable data={cases} columns={columns} pageSize={6} />
        )}
      </Card>
    </AdminLayout>
  );
}
