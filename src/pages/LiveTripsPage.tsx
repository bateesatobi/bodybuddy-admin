import { useActiveTrips, useOnlineRiders, useRiders } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Skeleton } from '@/components/Skeleton';
import { DataTable, StatusPill } from '@/components/admin/DataTable';
import { FilterChips } from '@/components/admin/FilterChips';
import { LiveMap } from '@/components/admin/LiveMap';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Trip } from '@boda/types';
import { createColumnHelper } from '@tanstack/react-table';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

type LiveTripRow = Trip & {
  resolvedRiderName: string;
  passengerName: string;
  sharing: string;
};

const columnHelper = createColumnHelper<LiveTripRow>();

const columns = [
  columnHelper.accessor('id', {
    header: 'Trip',
    cell: (c) => `#${c.getValue().replace(/^trip_/, '').slice(0, 8).toUpperCase()}`,
  }),
  columnHelper.accessor('passengerName', { header: 'Sharer' }),
  columnHelper.accessor('resolvedRiderName', { header: 'Rider' }),
  columnHelper.display({
    id: 'route',
    header: 'Route',
    cell: ({ row }) => `${row.original.pickupName} → ${row.original.dropoffName}`,
  }),
  columnHelper.accessor('etaMinutes', {
    header: 'ETA',
    cell: (c) => {
      const val = c.getValue();
      return val !== undefined ? `${val} min` : '—';
    },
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
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState('All');
  const [selectedTripId, setSelectedTripId] = useState<string | null>(null);

  const searchQuery = (searchParams.get('q') ?? '').trim().toLowerCase();

  const formatPassenger = (name: string) => {
    const [first, last] = name.split(' ');
    if (!first || !last) return name;
    return `${first} ${last.charAt(0)}.`;
  };

  const rows: LiveTripRow[] = useMemo(() => {
    return (active.data ?? []).map((trip) => {
      const rider = riders.data?.find((r) => r.id === trip.riderId);
      const sharer =
        trip.sharerName ??
        (trip.passengerId ? `Member ${trip.passengerId.slice(0, 8)}` : 'Member');
      return {
        ...trip,
        resolvedRiderName: trip.riderName || rider?.name || 'Unassigned',
        passengerName: formatPassenger(sharer),
        sharing: (trip.sharedWithIds?.length ?? 0) > 0 || trip.shareCode ? 'Shared' : 'Private',
      };
    });
  }, [active.data, riders.data]);

  const filtered = useMemo(() => {
    let list = rows;
    switch (filter) {
      case 'Shared':
        list = list.filter((r) => (r.sharedWithIds?.length ?? 0) > 0 || Boolean(r.shareCode));
        break;
      case 'Night rides':
        list = list.filter((r) => r.isNight);
        break;
      case 'RideCheck':
        list = list.filter((r) => r.rideCheckPending || (r.anomaly && r.anomaly !== 'none'));
        break;
      case 'Flagged':
        list = list.filter(
          (r) =>
            r.anomaly === 'long_stop' ||
            r.anomaly === 'route_deviation' ||
            r.anomaly === 'no_movement',
        );
        break;
      case 'All':
      default:
        break;
    }

    if (searchQuery) {
      list = list.filter(
        (r) =>
          r.id.toLowerCase().includes(searchQuery) ||
          r.passengerName.toLowerCase().includes(searchQuery) ||
          r.resolvedRiderName.toLowerCase().includes(searchQuery) ||
          r.pickupName.toLowerCase().includes(searchQuery) ||
          r.dropoffName.toLowerCase().includes(searchQuery),
      );
    }

    return list;
  }, [filter, rows, searchQuery]);

  const count = active.data?.length ?? 0;
  const focusTrip = useMemo(
    () => filtered.find((t) => t.id === selectedTripId) ?? filtered[0] ?? null,
    [filtered, selectedTripId],
  );

  return (
    <AdminLayout>
      <PageHeader
        title="Shared trips"
        subtitle={`${count} active trip${count === 1 ? '' : 's'} · click a row to focus its route on the map`}
      />

      {active.isError || online.isError ? (
        <ErrorBanner
          title="Unable to load live trips"
          message={active.error?.message || online.error?.message}
          onRetry={() => {
            void active.refetch();
            void online.refetch();
          }}
        />
      ) : null}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          options={['All', 'Shared', 'Night rides', 'RideCheck', 'Flagged']}
          value={filter}
          onChange={setFilter}
        />
        {searchQuery ? (
          <div className="flex items-center gap-2 text-sm">
            <Chip tone="primary">Search: {searchParams.get('q')}</Chip>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                searchParams.delete('q');
                setSearchParams(searchParams);
              }}
            >
              Clear
            </Button>
          </div>
        ) : null}
      </div>

      <Card className="mb-6" padding="none">
        <div className="p-4">
          <CardHeader
            title="Live map"
            subtitle={
              focusTrip
                ? `Focused route: ${focusTrip.pickupName} → ${focusTrip.dropoffName}`
                : 'Shared routes BodyBuddy members are watching'
            }
          />
        </div>
        <LiveMap
          riders={online.data ?? []}
          tripRoute={focusTrip}
          liveCount={count}
          heightClass="h-80"
          className="rounded-none border-x-0 border-b-0"
        />
      </Card>

      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-sm text-text-muted">
          Showing {filtered.length} of {count} active trip{count === 1 ? '' : 's'}
        </p>
        <Chip tone="live" dot>
          Live
        </Chip>
      </div>

      {active.isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          pageSize={8}
          onRowClick={(row) => setSelectedTripId(row.id)}
          isRowSelected={(row) => row.id === focusTrip?.id}
          empty={
            <Card>
              <EmptyState
                title="No matching active trips"
                description={
                  count === 0
                    ? 'Active shared trips will appear here automatically.'
                    : 'Try clearing your filter or search query.'
                }
              />
            </Card>
          }
        />
      )}
    </AdminLayout>
  );
}
