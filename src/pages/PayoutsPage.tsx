import {
  usePayoutSummary,
  usePayouts,
  useRetryPayout,
  useRiders,
  useRunPayouts,
} from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { KpiCard } from '@/components/KpiCard';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { DataTable, StatusPill } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Payout, PayoutProvider } from '@boda/types';
import { formatUgx } from '@boda/types';
import { createColumnHelper } from '@tanstack/react-table';
import { RefreshCw, Wallet } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

type PayoutRow = Payout & { riderName: string; phone: string };

const columnHelper = createColumnHelper<PayoutRow>();

function providerLabel(provider: PayoutProvider): string {
  return provider === 'airtel_money' ? 'Airtel Money' : 'MTN MoMo';
}

export function PayoutsPage() {
  const payouts = usePayouts();
  const summary = usePayoutSummary();
  const riders = useRiders();
  const runPayouts = useRunPayouts();
  const retryPayout = useRetryPayout();
  const toast = useToast();
  const [retryingAll, setRetryingAll] = useState(false);

  const rows: PayoutRow[] = useMemo(
    () =>
      (payouts.data ?? []).map((p) => {
        const rider = riders.data?.find((r) => r.id === p.riderId);
        return {
          ...p,
          riderName: rider?.name ?? `Rider ${p.riderId.slice(0, 8)}`,
          phone: rider?.phone ?? '—',
        };
      }),
    [payouts.data, riders.data],
  );

  const failedRows = useMemo(() => rows.filter((r) => r.status === 'failed'), [rows]);
  const pendingCount = useMemo(
    () => rows.filter((r) => r.status === 'pending').length,
    [rows],
  );

  const handleRunPayouts = async () => {
    try {
      const res = await runPayouts.mutateAsync();
      toast.push({
        tone: 'success',
        title: 'Payout run complete',
        message: res.message,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Payout run failed',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  };

  const handleRetrySingle = useCallback(
    async (payout: PayoutRow) => {
      try {
        const res = await retryPayout.mutateAsync(payout.id);
        toast.push({
          tone: 'success',
          title: res.message || 'Queued for retry',
          message: `${payout.riderName} · ${formatUgx(payout.amountUgx)}`,
        });
      } catch (err) {
        toast.push({
          tone: 'error',
          title: 'Retry failed',
          message: err instanceof Error ? err.message : 'Please try again.',
        });
      }
    },
    [retryPayout, toast],
  );

  const handleRetryAllFailed = async () => {
    if (failedRows.length === 0) return;
    setRetryingAll(true);
    let succeeded = 0;
    let errored = 0;
    try {
      for (const row of failedRows) {
        try {
          await retryPayout.mutateAsync(row.id);
          succeeded += 1;
        } catch {
          errored += 1;
        }
      }
      if (errored === 0) {
        toast.push({
          tone: 'success',
          title: 'Failed payouts queued for retry',
          message: `${succeeded} payout${succeeded === 1 ? '' : 's'} queued.`,
        });
      } else {
        toast.push({
          tone: 'warning',
          title: 'Partial retry completed',
          message: `${succeeded} queued, ${errored} failed to retry.`,
        });
      }
    } finally {
      setRetryingAll(false);
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor('riderName', { header: 'Rider' }),
      columnHelper.accessor('provider', {
        header: 'Provider',
        cell: (c) => (
          <Chip tone={c.getValue() === 'airtel_money' ? 'danger' : 'primary'}>
            {providerLabel(c.getValue())}
          </Chip>
        ),
      }),
      columnHelper.accessor('phone', { header: 'Phone' }),
      columnHelper.accessor('amountUgx', {
        header: 'Amount',
        cell: (c) => formatUgx(c.getValue()),
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        cell: (c) => <StatusPill status={c.getValue()} />,
      }),
      columnHelper.accessor('createdAt', {
        header: 'Created',
        cell: (c) => (c.getValue() ? new Date(c.getValue()).toLocaleDateString() : '—'),
      }),
      columnHelper.display({
        id: 'actions',
        header: 'Action',
        cell: ({ row }) =>
          row.original.status === 'failed' ? (
            <Button
              size="sm"
              variant="outline"
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
              disabled={retryPayout.isPending || retryingAll}
              onClick={() => void handleRetrySingle(row.original)}
            >
              Retry
            </Button>
          ) : (
            <span className="text-xs text-text-muted">—</span>
          ),
      }),
    ],
    [handleRetrySingle, retryPayout.isPending, retryingAll],
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Payouts"
        subtitle="Weekly rider earnings and mobile money disbursements"
        actions={
          <>
            <Button
              leftIcon={<Wallet className="h-4 w-4" />}
              disabled={runPayouts.isPending || pendingCount === 0}
              onClick={() => void handleRunPayouts()}
            >
              {runPayouts.isPending ? 'Running…' : 'Run payout'}
            </Button>
            <Button
              variant="secondary"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              disabled={retryingAll || failedRows.length === 0}
              onClick={() => void handleRetryAllFailed()}
            >
              {retryingAll ? 'Retrying…' : `Retry failed (${failedRows.length})`}
            </Button>
          </>
        }
      />

      {payouts.isError || summary.isError ? (
        <ErrorBanner
          title="Unable to load payouts"
          message={payouts.error?.message || summary.error?.message}
          onRetry={() => {
            void payouts.refetch();
            void summary.refetch();
          }}
        />
      ) : null}

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summary.isLoading || payouts.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <KpiCard
              label="Paid"
              value={formatUgx(Math.round(summary.data?.paid_total ?? 0))}
              hideSpark
              trendLabel="Settled"
              accent="success"
            />
            <KpiCard
              label="Pending"
              value={formatUgx(Math.round(summary.data?.pending_total ?? 0))}
              trendLabel={`${pendingCount} awaiting run`}
              hideSpark
            />
            <KpiCard
              label="Failed"
              value={summary.data?.failed_count ?? failedRows.length}
              trendLabel={failedRows.length > 0 ? 'Retry needed' : 'None failed'}
              accent={failedRows.length > 0 ? 'danger' : 'success'}
              hideSpark
            />
            <KpiCard label="Queue size" value={rows.length} trendLabel="All payouts" hideSpark />
          </>
        )}
      </div>

      <Card>
        <CardHeader
          title="Mobile money payout queue"
          subtitle="MTN MoMo and Airtel Money fleet disbursements"
        />
        {payouts.isLoading ? (
          <Skeleton className="h-56" />
        ) : (
          <DataTable
            data={rows}
            columns={columns}
            pageSize={6}
            empty={
              <EmptyState
                title="No payouts queued"
                description="Rider mobile money payouts will appear here once generated."
              />
            }
          />
        )}
      </Card>
    </AdminLayout>
  );
}
