import { useActiveTrips, useOnlineRiders, useRiders } from '@/api/hooks';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { DataTable, StatusPill } from '@/components/admin/DataTable';
import { FilterChips } from '@/components/admin/FilterChips';
import { LiveMap } from '@/components/admin/LiveMap';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockPassengers } from '@boda/mock';
import type { Trip } from '@boda/types';
import { createColumnHelper } from '@tanstack/react-table';
import { useMemo, useState } from 'react';

type LiveTripRow = Trip & {
  riderName: string;
  passengerName: string;
  sharing: string;
};

const columnHelper = createColumnHelper<LiveTripRow>();

const columns = [
  columnHelper.accessor('id', {
    header: 'Trip',
    cell: (c) => c.getValue().replace('trip_', '#').toUpperCase(),
  }),
  columnHelper.accessor('passengerName', { header: 'Sharer' }),
  columnHelper.display({
    id: 'route',
    header: 'Route',
    cell: ({ row }) => `${row.original.pickupName} → ${row.original.dropoffName}`,
  }),
  columnHelper.accessor('etaMinutes', {
    header: 'ETA',
    cell: (c) => `${c.getValue() ?? '—'} min`,
  }),
  columnHelper.display({
    id: 'watchers',
    header: 'Watchers',
    cell: ({ row }) => `${row.original.sharedWithIds?.length ?? 0} buddies`,
  }),
  columnHelper.accessor('sharing', { header: 'Sharing' }),
  columnHelper.display({
    id: 'safety',
    header: 'Anomaly',
    cell: ({ row }) => {
      const anomaly = row.original.anomaly;
      if (anomaly === 'long_stop') return <Chip tone="warning">Long stop</Chip>;
      if (anomaly === 'route_deviation') return <Chip tone="danger">Route</Chip>;
      if (anomaly === 'no_movement') return <Chip tone="warning">No movement</Chip>;
      if (row.original.rideCheckPending) return <Chip tone="warning">Check-in</Chip>;
      if (row.original.isNight) return <Chip tone="neutral">Night</Chip>;
      return <span className="text-xs text-text-muted">OK</span>;
    },
  }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (c) => <StatusPill status={c.getValue()} />,
  }),
];

export function LiveTripsPage() {
  const active = useActiveTrips();
  const riders = useRiders();
  const online = useOnlineRiders();
  const [filter, setFilter] = useState('All');

  const formatPassenger = (name: string) => {
    const [first, last] = name.split(' ');
    if (!first || !last) return name;
    return `${first} ${last.charAt(0)}.`;
  };

  const rows: LiveTripRow[] = useMemo(() => {
    return (active.data ?? []).map((trip) => {
      const rider = riders.data?.find((r) => r.id === trip.riderId);
      const passenger = mockPassengers.find((p) => p.id === trip.passengerId);
      const sharer = trip.sharerName ?? passenger?.name ?? 'Member';
      return {
        ...trip,
        riderName: rider?.name ?? trip.riderId,
        passengerName: formatPassenger(sharer),
        sharing: (trip.sharedWithIds?.length ?? 0) > 0 || trip.shareCode ? 'Shared' : 'Private',
      };
    });
  }, [active.data, riders.data]);

  const filtered = useMemo(() => {
    switch (filter) {
      case 'Shared':
        return rows.filter((r) => (r.sharedWithIds?.length ?? 0) > 0 || r.shareCode);
      case 'Night rides':
        return rows.filter((r) => r.isNight);
      case 'RideCheck':
        return rows.filter((r) => r.rideCheckPending || (r.anomaly && r.anomaly !== 'none'));
      case 'Flagged':
        return rows.filter(
          (r) => r.anomaly === 'long_stop' || r.anomaly === 'route_deviation' || r.anomaly === 'no_movement',
        );
      case 'All':
      default:
        return rows;
    }
  }, [filter, rows]);

  const count = active.data?.length ?? rows.length;
  const focusTrip = active.data?.[0];

  return (
    <AdminLayout>
      <PageHeader
        title="Shared trips"
        subtitle={`${count} on this feed · in-app watchers on the map`}
      />

      <FilterChips
        className="mb-4"
        options={['All', 'Shared', 'Night rides', 'RideCheck', 'Flagged']}
        value={filter}
        onChange={setFilter}
      />

      <Card className="mb-6" padding="none">
        <div className="p-4">
          <CardHeader title="Live map" subtitle="Shared routes BodyBuddy members are watching" />
        </div>
        <LiveMap
          riders={online.data ?? []}
          tripRoute={focusTrip ?? null}
          liveCount={count}
          heightClass="h-80"
          className="rounded-none border-x-0 border-b-0"
        />
      </Card>

      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm text-text-muted">
          Showing {filtered.length} on this page · {count} active from API
        </p>
        <Chip tone="live" dot>
          Live
        </Chip>
      </div>
      <DataTable data={filtered} columns={columns} pageSize={8} />
    </AdminLayout>
  );
}