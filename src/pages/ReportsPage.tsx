import { useReports, useUpdateReportStatus, type ReportRow } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { DataTable } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { createColumnHelper } from '@tanstack/react-table';
import { useCallback, useMemo, useState } from 'react';

const columnHelper = createColumnHelper<ReportRow>();

function severityTone(severity: string): 'danger' | 'warning' | 'neutral' {
  const s = severity.trim().toLowerCase();
  if (s === 'high') return 'danger';
  if (s === 'medium') return 'warning';
  return 'neutral';
}

function reportStatusTone(status: string): 'danger' | 'warning' | 'success' {
  const s = status.trim().toLowerCase().replace(/_/g, ' ');
  if (s === 'open') return 'danger';
  if (s === 'in review') return 'warning';
  return 'success';
}

function normalizedStatus(row: ReportRow): 'open' | 'in_review' | 'closed' {
  const raw = (row.rawStatus || row.status).trim().toLowerCase().replace(/\s+/g, '_');
  if (raw === 'open') return 'open';
  if (raw === 'in_review') return 'in_review';
  return 'closed';
}

export function ReportsPage() {
  const reports = useReports();
  const updateStatus = useUpdateReportStatus();
  const toast = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  const cases = reports.data ?? [];
  const openCount = cases.filter((c) => {
    const s = normalizedStatus(c);
    return s === 'open' || s === 'in_review';
  }).length;

  const handleTransition = useCallback(
    async (row: ReportRow, nextStatus: 'open' | 'in_review' | 'closed') => {
      setBusyId(row.rawId);
      try {
        await updateStatus.mutateAsync({ rawId: row.rawId, status: nextStatus });
        const label =
          nextStatus === 'in_review' ? 'In review' : nextStatus === 'closed' ? 'Closed' : 'Open';
        toast.push({
          tone: 'success',
          title: `Case ${row.id} moved to ${label}`,
          message: row.title,
        });
      } catch (err) {
        toast.push({
          tone: 'error',
          title: 'Unable to update report status',
          message: err instanceof Error ? err.message : 'Please try again.',
        });
      } finally {
        setBusyId(null);
      }
    },
    [toast, updateStatus],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor('id', { header: 'Case' }),
      columnHelper.accessor('title', {
        header: 'Issue',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-ink">{row.original.title}</p>
            {row.original.description ? (
              <p className="max-w-md truncate text-xs text-text-muted">
                {row.original.description}
              </p>
            ) : null}
          </div>
        ),
      }),
      columnHelper.accessor('severity', {
        header: 'Severity',
        cell: (c) => <Chip tone={severityTone(c.getValue())}>{c.getValue()}</Chip>,
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (c) => <Chip tone={reportStatusTone(c.getValue())}>{c.getValue()}</Chip>,
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Transition',
        cell: ({ row }) => {
          const current = normalizedStatus(row.original);
          const isBusy = busyId === row.original.rawId;
          return (
            <div className="flex flex-wrap gap-1.5">
              {current === 'open' ? (
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={isBusy}
                  onClick={() => void handleTransition(row.original, 'in_review')}
                >
                  Start review
                </Button>
              ) : null}
              {current !== 'closed' ? (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => void handleTransition(row.original, 'closed')}
                >
                  Close case
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={isBusy}
                  onClick={() => void handleTransition(row.original, 'open')}
                >
                  Reopen
                </Button>
              )}
            </div>
          );
        },
      }),
    ],
    [busyId, handleTransition],
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Reports"
        subtitle={`${openCount} open or in review · safety and compliance queue`}
      />

      {reports.isError ? (
        <ErrorBanner
          title="Unable to load reports"
          message={reports.error?.message}
          onRetry={() => void reports.refetch()}
        />
      ) : null}

      <Card>
        <CardHeader title="Rider & trip cases" subtitle="Track and resolve safety incidents" />
        {reports.isLoading ? (
          <Skeleton className="h-48" />
        ) : (
          <DataTable
            data={cases}
            columns={columns}
            pageSize={6}
            empty={
              <EmptyState
                title="No reports filed"
                description="Safety warnings, coaching logs, and user-submitted incident reports will appear here."
              />
            }
          />
        )}
      </Card>
    </AdminLayout>
  );
}
