import { useRiders } from '@/api/hooks';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { KpiCard } from '@/components/KpiCard';
import { ScoreBar } from '@/components/ScoreBar';
import { DataTable, StatusPill } from '@/components/admin/DataTable';
import { FilterChips } from '@/components/admin/FilterChips';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const columnHelper = createColumnHelper<Awaited<ReturnType<typeof import('@boda/mock').riderRepo.list>>[number]>();

const columns = [
  columnHelper.display({
    id: 'rider',
    header: 'Member',
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.original.name} size="sm" />
        <div>
          <p className="font-semibold">{row.original.name}</p>
          <p className="text-xs text-text-muted">{row.original.plate}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.accessor('plate', { header: 'ID / plate' }),
  columnHelper.accessor('stage', { header: 'Area' }),
  columnHelper.accessor('status', { header: 'Status', cell: (c) => <StatusPill status={c.getValue()} /> }),
  columnHelper.accessor('safetyScore', {
    header: 'Safety score',
    cell: (c) => <ScoreBar score={c.getValue()} />,
  }),
  columnHelper.accessor('helmetCheckOk', {
    header: 'Helmet',
    cell: (c) =>
      c.getValue() ? (
        <StatusPill status="verified" />
      ) : (
        <span className="text-sm font-semibold text-danger-fg">Missing</span>
      ),
  }),
  columnHelper.accessor('tripCount', { header: 'Trips' }),
  columnHelper.accessor('incidents', { header: 'Incidents' }),
  columnHelper.accessor('online', {
    header: 'Activity',
    cell: (c) => (c.getValue() ? 'Online now' : 'Offline'),
  }),
];

export function RidersPage() {
  const riders = useRiders();
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    const list = riders.data ?? [];
    switch (filter) {
      case 'Verified':
        return list.filter((r) => r.status === 'verified');
      case 'Pending':
        return list.filter((r) => r.status === 'pending');
      case 'Low score':
        return list.filter((r) => r.safetyScore > 0 && r.safetyScore < 75);
      case 'No helmet':
        return list.filter((r) => !r.helmetCheckOk);
      default:
        return list;
    }
  }, [filter, riders.data]);

  const online = (riders.data ?? []).filter((r) => r.online).length;
  const pending = (riders.data ?? []).filter((r) => r.status === 'pending').length;
  const suspended = (riders.data ?? []).filter((r) => r.status === 'suspended').length;
  const trainingOverdue = (riders.data ?? []).filter((r) => r.trainingOverdue).length;

  return (
    <AdminLayout>
      <PageHeader
        title="Members"
        subtitle="BodyBuddy users · drivers and travelers"
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />}>Add rider</Button>
        }
      />

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Online" value={online} trendLabel="Live now" hideSpark />
        <KpiCard label="Pending review" value={pending} trendLabel="Needs action" hideSpark />
        <KpiCard label="Suspended" value={suspended} trendLabel="Watch list" hideSpark />
        <KpiCard label="Training overdue" value={trainingOverdue} trendLabel="Send reminders" accent="danger" hideSpark />
      </div>

      <FilterChips
        className="mb-4"
        options={['All', 'Verified', 'Pending', 'Low score', 'No helmet']}
        value={filter}
        onChange={setFilter}
      />

      <DataTable data={filtered} columns={columns} />
      <p className="mt-3 flex flex-wrap gap-4 text-sm text-text-muted">
        <Link to="/kyc" className="font-semibold text-map-route">
          Review KYC →
        </Link>
        <Link to="/rider-verification" className="font-semibold text-map-route">
          Open rider verification →
        </Link>
      </p>
    </AdminLayout>
  );
}