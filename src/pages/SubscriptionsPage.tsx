import { useSubscriptionSummary, useSubscriptions } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { KpiCard } from '@/components/KpiCard';
import { Skeleton } from '@/components/Skeleton';
import { DataTable, StatusPill } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { createColumnHelper } from '@tanstack/react-table';
import { CreditCard, Smartphone } from 'lucide-react';

type SubRow = {
  id: string;
  name: string;
  plan: string;
  method: 'card' | 'mtn' | 'airtel';
  status: string;
  renews: string;
  amount: string;
};

const columnHelper = createColumnHelper<SubRow>();

const columns = [
  columnHelper.accessor('name', { header: 'Member' }),
  columnHelper.accessor('plan', { header: 'Plan' }),
  columnHelper.accessor('method', {
    header: 'Pesapal method',
    cell: (c) => {
      const m = c.getValue();
      if (m === 'mtn')
        return (
          <span className="inline-flex items-center gap-2 rounded-md bg-primary px-2 py-1 text-xs font-extrabold text-onPrimary">
            <Smartphone className="h-3.5 w-3.5" /> MTN
          </span>
        );
      if (m === 'airtel')
        return (
          <span className="inline-flex items-center gap-2 rounded-md bg-danger px-2 py-1 text-xs font-extrabold text-white">
            <Smartphone className="h-3.5 w-3.5" /> Airtel
          </span>
        );
      return (
        <span className="inline-flex items-center gap-2 rounded-md bg-ink px-2 py-1 text-xs font-extrabold text-white">
          <CreditCard className="h-3.5 w-3.5" /> Card
        </span>
      );
    },
  }),
  columnHelper.accessor('amount', { header: 'Amount' }),
  columnHelper.accessor('renews', { header: 'Renews' }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (c) => <StatusPill status={c.getValue()} />,
  }),
];

export function SubscriptionsPage() {
  const subs = useSubscriptions();
  const summary = useSubscriptionSummary();
  const rows = (subs.data ?? []) as SubRow[];

  return (
    <AdminLayout>
      <PageHeader
        title="Subscriptions"
        subtitle="Yearly BodyBuddy plans · live from database"
        actions={<Button variant="secondary">Export</Button>}
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {summary.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <KpiCard
              label="Active yearly"
              value={summary.data?.active ?? 0}
              trendLabel="Pesapal settled"
              hideSpark
            />
            <KpiCard
              label="Revenue"
              value={`UGX ${(summary.data?.revenue ?? 0).toLocaleString()}`}
              trendLabel="Paid checkouts"
              hideSpark
            />
            <KpiCard label="Members listed" value={rows.length} trendLabel="All plans" hideSpark />
            <KpiCard label="Inactive / free" value={rows.filter((r) => r.status !== 'active').length} hideSpark />
          </>
        )}
      </div>

      <Card className="mb-6">
        <CardHeader title="Payment rails" subtitle="Pesapal-ready" />
        <div className="flex flex-wrap gap-2">
          <Chip tone="primary">Pesapal</Chip>
          <Chip tone="warning">MTN MoMo</Chip>
          <Chip tone="danger">Airtel Money</Chip>
          <Chip tone="neutral">Card</Chip>
        </div>
      </Card>

      {subs.isLoading ? <Skeleton className="h-64" /> : <DataTable data={rows} columns={columns} />}
    </AdminLayout>
  );
}
