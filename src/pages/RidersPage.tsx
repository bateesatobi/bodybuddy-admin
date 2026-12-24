import { useCreateRider, useRiders } from '@/api/hooks';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Input } from '@/components/Input';
import { KpiCard } from '@/components/KpiCard';
import { ScoreBar } from '@/components/ScoreBar';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { DataTable, StatusPill } from '@/components/admin/DataTable';
import { FilterChips } from '@/components/admin/FilterChips';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Rider } from '@boda/types';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

const columnHelper = createColumnHelper<Rider>();

const columns = [
  columnHelper.display({
    id: 'rider',
    header: 'Member',
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Avatar name={row.original.name} src={row.original.photoUrl} size="sm" />
        <div>
          <p className="font-semibold text-ink">{row.original.name}</p>
          <p className="text-xs text-text-muted">{row.original.phone || 'No phone'}</p>
        </div>
      </div>
    ),
  }),
  columnHelper.accessor('plate', { header: 'ID / plate' }),
  columnHelper.accessor('stage', { header: 'Vehicle / area' }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (c) => <StatusPill status={c.getValue()} />,
  }),
  columnHelper.accessor('safetyScore', {
    header: 'Safety score',
    cell: (c) => (
      <div className="min-w-[100px]">
        <ScoreBar score={c.getValue()} />
      </div>
    ),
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
    cell: (c) =>
      c.getValue() ? <Chip tone="success" dot>Online</Chip> : <Chip tone="neutral">Offline</Chip>,
  }),
];

export function RidersPage() {
  const riders = useRiders();
  const createRider = useCreateRider();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Boda');
  const [tempPassword, setTempPassword] = useState('');
  const [formError, setFormError] = useState<string>();

  const searchQuery = (searchParams.get('q') ?? '').trim().toLowerCase();

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const filtered = useMemo(() => {
    let list = riders.data ?? [];
    switch (filter) {
      case 'Verified':
        list = list.filter((r) => r.status === 'verified');
        break;
      case 'Pending':
        list = list.filter((r) => r.status === 'pending');
        break;
      case 'Low score':
        list = list.filter((r) => r.safetyScore > 0 && r.safetyScore < 75);
        break;
      case 'No helmet':
        list = list.filter((r) => !r.helmetCheckOk);
        break;
      default:
        break;
    }

    if (searchQuery) {
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(searchQuery) ||
          r.plate.toLowerCase().includes(searchQuery) ||
          r.phone.toLowerCase().includes(searchQuery) ||
          r.stage.toLowerCase().includes(searchQuery),
      );
    }

    return list;
  }, [filter, riders.data, searchQuery]);

  const online = (riders.data ?? []).filter((r) => r.online).length;
  const pending = (riders.data ?? []).filter((r) => r.status === 'pending').length;
  const suspended = (riders.data ?? []).filter((r) => r.status === 'suspended').length;
  const trainingOverdue = (riders.data ?? []).filter((r) => r.trainingOverdue).length;

  const resetForm = () => {
    setFullName('');
    setPhone('');
    setPlateNumber('');
    setVehicleType('Boda');
    setTempPassword('');
    setFormError(undefined);
  };

  const handleCreateRider = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(undefined);
    if (!fullName.trim() || !phone.trim() || !plateNumber.trim()) {
      setFormError('Full name, phone number, and plate number are required.');
      return;
    }
    if (tempPassword.length < 8) {
      setFormError('Temporary password must be at least 8 characters.');
      return;
    }
    try {
      await createRider.mutateAsync({
        full_name: fullName.trim(),
        phone: phone.trim(),
        plate_number: plateNumber.trim(),
        vehicle_type: vehicleType.trim() || 'Boda',
        temporary_password: tempPassword,
      });
      toast.push({
        tone: 'success',
        title: 'Rider added',
        message: `${fullName.trim()} (${plateNumber.trim().toUpperCase()})`,
      });
      resetForm();
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create rider.');
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Members"
        subtitle="BodyBuddy riders and fleet members"
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            Add rider
          </Button>
        }
      />

      {riders.isError ? (
        <ErrorBanner
          title="Unable to load riders"
          message={riders.error?.message}
          onRetry={() => void riders.refetch()}
        />
      ) : null}

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {riders.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <KpiCard label="Online" value={online} trendLabel="Live now" hideSpark />
            <KpiCard label="Pending review" value={pending} trendLabel="Needs action" hideSpark />
            <KpiCard label="Suspended" value={suspended} trendLabel="Watch list" hideSpark />
            <KpiCard
              label="Training overdue"
              value={trainingOverdue}
              trendLabel={trainingOverdue > 0 ? 'Send reminders' : 'Up to date'}
              accent={trainingOverdue > 0 ? 'danger' : 'success'}
              hideSpark
            />
          </>
        )}
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <FilterChips
          options={['All', 'Verified', 'Pending', 'Low score', 'No helmet']}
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

      {riders.isLoading ? (
        <Skeleton className="h-72" />
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          empty={
            <Card>
              <EmptyState
                title="No riders found"
                description={
                  (riders.data ?? []).length === 0
                    ? 'Add your first rider to begin onboarding.'
                    : 'No riders match the current filter or search query.'
                }
                actionLabel={(riders.data ?? []).length === 0 ? 'Add rider' : undefined}
                onAction={
                  (riders.data ?? []).length === 0 ? () => setModalOpen(true) : undefined
                }
              />
            </Card>
          }
        />
      )}

      <p className="mt-3 flex flex-wrap gap-4 text-sm text-text-muted">
        <Link to="/kyc" className="font-semibold text-map-route hover:underline">
          Review KYC →
        </Link>
        <Link to="/rider-verification" className="font-semibold text-map-route hover:underline">
          Open rider verification →
        </Link>
      </p>

      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-rider-title"
        >
          <Card className="w-full max-w-md" padding="lg">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 id="add-rider-title" className="text-lg font-bold text-ink">
                Add new rider
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-text-muted hover:bg-paper hover:text-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateRider} className="space-y-4">
              <Input
                label="Full name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Samuel Kiggundu"
              />
              <Input
                label="Phone number"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+256700000000"
              />
              <Input
                label="Plate number"
                required
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="e.g. UFE 123A"
              />
              <Input
                label="Vehicle type / stage"
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                placeholder="Boda"
              />
              <Input
                label="Temporary password"
                type="password"
                required
                minLength={8}
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
                hint="Minimum 8 characters. Rider will change this on first sign-in."
              />
              {formError ? (
                <p
                  role="alert"
                  className="rounded-md border border-danger/25 bg-danger-bg px-3 py-2 text-sm text-danger-fg"
                >
                  {formError}
                </p>
              ) : null}
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createRider.isPending}>
                  {createRider.isPending ? 'Adding…' : 'Create rider'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </AdminLayout>
  );
}
