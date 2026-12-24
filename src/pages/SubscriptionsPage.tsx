import { useSubscriptionSummary, useSubscriptions, type SubRow } from '@/api/hooks';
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
import { downloadCsv } from '@/lib/exportUtils';
import { createColumnHelper } from '@tanstack/react-table';
import { CreditCard, Download, Smartphone } from 'lucide-react';

const columnHelper = createColumnHelper<SubRow>();

const columns = [
  columnHelper.accessor('name', { header: 'Member' }),
  columnHelper.accessor('plan', { header: 'Plan' }),
  columnHelper.accessor('method', {
    header: 'Payment method',
    cell: (c) => {
      const m = c.getValue().toLowerCase();
      if (m.includes('mtn')) {
        return (
          <span className="inline-flex items-center gap-2 rounded-md bg-primary px-2 py-1 text-xs font-extrabold text-onPrimary">
            <Smartphone className="h-3.5 w-3.5" aria-hidden /> MTN MoMo
          </span>
        );
      }
      if (m.includes('airtel')) {
        return (
          <span className="inline-flex items-center gap-2 rounded-md bg-danger px-2 py-1 text-xs font-extrabold text-white">
            <Smartphone className="h-3.5 w-3.5" aria-hidden /> Airtel Money
          </span>
        );
      }
      return (
        <span className="inline-flex items-center gap-2 rounded-md bg-ink px-2 py-1 text-xs font-extrabold text-white">
          <CreditCard className="h-3.5 w-3.5" aria-hidden />{' '}
          {m === 'pesapal' ? 'Pesapal' : 'Card'}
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
  const toast = useToast();
  const rows = subs.data ?? [];

  const handleExport = () => {
    const dateSlug = new Date().toISOString().slice(0, 10);
    downloadCsv(
      `bodybuddy-subscriptions-${dateSlug}.csv`,
      ['ID', 'Member', 'Plan', 'Method', 'Amount', 'Renews', 'Status'],
      rows.map((r) => [r.id, r.name, r.plan, r.method, r.amount, r.renews, r.status]),
    );
    toast.push({
      tone: 'success',
      title: 'Subscriptions exported',
      message: `${rows.length} row${rows.length === 1 ? '' : 's'} saved to CSV.`,
    });
  };

  const kpisLoading = summary.isLoading || subs.isLoading;

  return (
    <AdminLayout>
      <PageHeader
        title="Subscriptions"
        subtitle="Yearly BodyBuddy safety plans and Pesapal billing"
        actions={
          <Button
            variant="secondary"
            leftIcon={<Download className="h-4 w-4" />}
            disabled={subs.isLoading || rows.length === 0}
            onClick={handleExport}
          >
            Export CSV
          </Button>
        }
      />

      {subs.isError || summary.isError ? (
        <ErrorBanner
          title="Unable to load subscriptions"
          message={subs.error?.message || summary.error?.message}
          onRetry={() => {
            void subs.refetch();
            void summary.refetch();
          }}
        />
      ) : null}

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {kpisLoading ? (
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
            <KpiCard
              label="Inactive / free"
              value={rows.filter((r) => r.status.toLowerCase() !== 'active').length}
              hideSpark
            />
          </>
        )}
      </div>

      <Card className="mb-6">
        <CardHeader title="Payment rails" subtitle="Pesapal-supported methods" />
        <div className="flex flex-wrap gap-2">
          <Chip tone="primary">Pesapal</Chip>
          <Chip tone="warning">MTN MoMo</Chip>
          <Chip tone="danger">Airtel Money</Chip>
          <Chip tone="neutral">Card</Chip>
        </div>
      </Card>

      {subs.isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <DataTable
          data={rows}
          columns={columns}
          empty={
            <Card>
              <EmptyState
                title="No subscriptions yet"
                description="Active and past member subscriptions will appear here."
              />
            </Card>
          }
        />
      )}
    </AdminLayout>
  );
}
