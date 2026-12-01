import { usePayoutSummary, usePayouts, useRiders } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { KpiCard } from '@/components/KpiCard';
import { DataTable, StatusPill } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Payout } from '@boda/types';
import { formatUgx } from '@boda/types';
import { createColumnHelper } from '@tanstack/react-table';
import { RefreshCw, Wallet } from 'lucide-react';

const columnHelper = createColumnHelper<Payout & { riderName: string; phone: string }>();

const columns = [
  columnHelper.accessor('riderName', { header: 'Rider' }),
  columnHelper.accessor('phone', { header: 'MTN MoMo' }),
  columnHelper.accessor('amountUgx', { header: 'Amount', cell: (c) => formatUgx(c.getValue()) }),
  columnHelper.accessor('status', { header: 'Status', cell: (c) => <StatusPill status={c.getValue()} /> }),
  columnHelper.accessor('createdAt', {
    header: 'Created',
    cell: (c) => new Date(c.getValue()).toLocaleDateString(),
  }),
];

export function PayoutsPage() {
  const payouts = usePayouts();
  const summary = usePayoutSummary();
  const riders = useRiders();

  const rows = (payouts.data ?? []).map((p) => {
    const rider = riders.data?.find((r) => r.id === p.riderId);
    return {
      ...p,
      riderName: rider?.name ?? p.riderId,
      phone: rider?.phone ?? '—',
    };
  });

  return (
    <AdminLayout>
      <PageHeader
        title="Payouts"
        subtitle="Weekly earnings and mobile money payouts"
        actions={
          <>
            <Button leftIcon={<Wallet className="h-4 w-4" />}>Run payout</Button>
            <Button variant="secondary" leftIcon={<RefreshCw className="h-4 w-4" />}>
              Retry failed
            </Button>
          </>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
          trendLabel="From database"
          hideSpark
        />
        <KpiCard
          label="Failed"
          value={summary.data?.failed_count ?? rows.filter((r) => r.status === 'failed').length}
          trendLabel="Retry needed"
          accent="danger"
          hideSpark
        />
        <KpiCard label="Queue size" value={rows.length} trendLabel="All payouts" hideSpark />
      </div>

      <Card>
        <CardHeader title="MTN MoMo queue" subtitle="Peter · Moses · fleet payouts" />
        <DataTable data={rows} columns={columns} pageSize={6} />
      </Card>
    </AdminLayout>
  );
}