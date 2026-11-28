import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { KpiCard } from '@/components/KpiCard';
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

const rows: SubRow[] = [
  {
    id: 'sub_1',
    name: 'Sari Putri',
    plan: 'Yearly',
    method: 'mtn',
    status: 'active',
    renews: '28 Nov 2027',
    amount: 'UGX 120,000',
  },
  {
    id: 'sub_2',
    name: 'James Mugisha',
    plan: 'Yearly',
    method: 'airtel',
    status: 'active',
    renews: '12 Jan 2027',
    amount: 'UGX 120,000',
  },
  {
    id: 'sub_3',
    name: 'Andi Wijaya',
    plan: 'Yearly',
    method: 'card',
    status: 'pending',
    renews: '—',
    amount: 'UGX 120,000',
  },
  {
    id: 'sub_4',
    name: 'Grace Namuli',
    plan: 'Yearly',
    method: 'mtn',
    status: 'failed',
    renews: '—',
    amount: 'UGX 120,000',
  },
];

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
  return (
    <AdminLayout>
      <PageHeader
        title="Subscriptions"
        subtitle="Yearly BodyBuddy plans · Pesapal (card, MTN, Airtel)"
        actions={<Button variant="secondary">Export</Button>}
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active yearly" value={842} trendLabel="Pesapal settled" hideSpark />
        <KpiCard label="MTN MoMo" value="61%" trendLabel="Of payments" hideSpark />
        <KpiCard label="Airtel Money" value="24%" trendLabel="Of payments" hideSpark />
        <KpiCard label="Cards" value="15%" trendLabel="Visa · Mastercard" hideSpark />
      </div>

      <Card className="mb-6">
        <CardHeader title="Payment rails" subtitle="Ready for Pesapal integration" />
        <div className="flex flex-wrap gap-2">
          <Chip tone="primary">Pesapal</Chip>
          <Chip tone="warning">MTN MoMo</Chip>
          <Chip tone="danger">Airtel Money</Chip>
          <Chip tone="neutral">Card</Chip>
        </div>
      </Card>

      <DataTable data={rows} columns={columns} />
    </AdminLayout>
  );
}
