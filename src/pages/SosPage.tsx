import {
  useEscalateSos,
  useOpenSos,
  useResolveSos,
  useRiders,
  useSosAlerts,
} from '@/api/hooks';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { RatingStars } from '@/components/RatingStars';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { LiveMap } from '@/components/admin/LiveMap';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { cn } from '@/lib/utils';
import type { SosAlert } from '@boda/types';
import { CheckCircle2, Phone, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';

const PLAYBOOK = [
  { id: 'call', label: 'Call passenger' },
  { id: 'contacts', label: 'Confirm contacts reached' },
  { id: 'location', label: 'Verify live location' },
  { id: 'escalate', label: 'Escalate if no response' },
] as const;

const STATUS_PRIORITY: Record<SosAlert['status'], number> = {
  active: 0,
  escalated: 1,
  resolved: 2,
  cancelled: 3,
};

function computeAverageResponse(alerts: SosAlert[]): string {
  const deltas: number[] = [];
  for (const a of alerts) {
    if (!a.triggeredAt || !a.resolvedAt) continue;
    const start = Date.parse(a.triggeredAt);
    const end = Date.parse(a.resolvedAt);
    if (!Number.isNaN(start) && !Number.isNaN(end) && end >= start) {
      deltas.push((end - start) / 1000);
    }
  }
  if (deltas.length === 0) return '—';
  const avgSec = Math.round(deltas.reduce((sum, d) => sum + d, 0) / deltas.length);
  const mins = Math.floor(avgSec / 60);
  const secs = avgSec % 60;
  return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
}

export function SosPage() {
  const alerts = useSosAlerts();
  const open = useOpenSos();
  const riders = useRiders();
  const resolve = useResolveSos();
  const escalate = useEscalateSos();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playbookDone, setPlaybookDone] = useState<Record<string, string[]>>({});

  const boardAlerts = useMemo(() => {
    const list = alerts.data ?? [];
    return [...list].sort((a, b) => {
      const priorityDiff = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status];
      if (priorityDiff !== 0) return priorityDiff;
      const timeA = a.triggeredAt ? Date.parse(a.triggeredAt) : 0;
      const timeB = b.triggeredAt ? Date.parse(b.triggeredAt) : 0;
      return timeB - timeA;
    });
  }, [alerts.data]);

  const selected =
    boardAlerts.find((a) => a.id === selectedId) ??
    boardAlerts.find((a) => a.status === 'active' || a.status === 'escalated') ??
    boardAlerts[0];

  const rider = useMemo(
    () => (selected?.riderId ? riders.data?.find((r) => r.id === selected.riderId) : undefined),
    [riders.data, selected?.riderId],
  );

  const passengerName =
    selected?.passengerName ||
    (selected?.passengerId ? `Member ${selected.passengerId.slice(0, 8)}` : 'Unknown passenger');
  const passengerPhone = selected?.passengerPhone ?? null;
  const doneSteps = selected ? playbookDone[selected.id] ?? [] : [];

  const openCount = open.data?.length ?? 0;
  const avgResponse = useMemo(() => computeAverageResponse(alerts.data ?? []), [alerts.data]);

  const toggleStep = (stepId: string) => {
    if (!selected) return;
    setPlaybookDone((prev) => {
      const current = prev[selected.id] ?? [];
      const next = current.includes(stepId)
        ? current.filter((id) => id !== stepId)
        : [...current, stepId];
      return { ...prev, [selected.id]: next };
    });
  };

  const handleEscalate = async () => {
    if (!selected) return;
    try {
      await escalate.mutateAsync(selected.id);
      toast.push({
        tone: 'warning',
        title: 'Incident escalated',
        message: `${passengerName} · ${selected.locationName}`,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Failed to escalate alert',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  };

  const handleResolve = async () => {
    if (!selected) return;
    try {
      await resolve.mutateAsync(selected.id);
      toast.push({
        tone: 'success',
        title: 'Incident resolved',
        message: `${passengerName} · ${selected.locationName}`,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Failed to resolve alert',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  };

  const isClosed = selected?.status === 'resolved' || selected?.status === 'cancelled';

  return (
    <AdminLayout>
      <PageHeader
        title="Panic command center"
        subtitle={`${openCount} open · average resolution ${avgResponse}`}
      />

      {alerts.isError || open.isError ? (
        <ErrorBanner
          title="Unable to load SOS alerts"
          message={alerts.error?.message || open.error?.message}
          onRetry={() => {
            void alerts.refetch();
            void open.refetch();
          }}
        />
      ) : null}

      {alerts.isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-[520px]" />
          <Skeleton className="h-[520px]" />
          <Skeleton className="h-[520px]" />
        </div>
      ) : boardAlerts.length === 0 ? (
        <Card>
          <EmptyState
            title="No panic alerts"
            description="When a passenger or rider triggers an SOS alert, it will appear here in real time."
          />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader title="Alert list" subtitle={`${boardAlerts.length} total incidents`} />
            <ul className="max-h-[520px] space-y-2 overflow-y-auto">
              {boardAlerts.map((alert) => {
                const isSelected = alert.id === selected?.id;
                return (
                  <li key={alert.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(alert.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        'w-full rounded-md border p-3 text-left transition',
                        isSelected
                          ? 'border-danger bg-danger-bg/40'
                          : 'border-border hover:border-danger/40 hover:bg-danger-bg/20',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-ink">
                          {alert.passengerName || alert.locationName}
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          {alert.silent ? <Chip tone="warning">Silent</Chip> : null}
                          <Chip
                            tone={
                              alert.status === 'resolved'
                                ? 'success'
                                : alert.status === 'active' || alert.status === 'escalated'
                                  ? 'danger'
                                  : 'neutral'
                            }
                            dot={alert.status === 'active' || alert.status === 'escalated'}
                          >
                            {alert.status === 'active'
                              ? 'Active'
                              : alert.status === 'escalated'
                                ? 'Escalated'
                                : alert.status === 'resolved'
                                  ? 'Resolved'
                                  : 'Cancelled'}
                          </Chip>
                        </div>
                      </div>
                      <p className="mt-1 truncate text-xs text-text-muted">
                        {alert.locationName}
                        {alert.triggeredAt
                          ? ` · ${new Date(alert.triggeredAt).toLocaleString()}`
                          : ''}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="lg:col-span-1" padding="none">
            <div className="p-4">
              <CardHeader title="Live location" subtitle="Updating every 5s" />
            </div>
            <LiveMap
              sosAlerts={selected ? [selected] : open.data ?? []}
              riders={rider ? [rider] : []}
              heightClass="h-[460px]"
              className="rounded-none border-x-0 border-b-0"
            />
          </Card>

          <Card>
            <CardHeader
              title="Incident panel"
              subtitle={selected?.locationName ?? 'Select an alert'}
            />
            {selected ? (
              <>
                <div className="mb-4 space-y-3 rounded-md border border-border bg-paper px-3 py-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Passenger
                    </p>
                    <p className="font-semibold text-ink">{passengerName}</p>
                    <p className="text-xs text-text-muted">
                      {passengerPhone ?? 'No phone number on file'} · {selected.contactsNotified}{' '}
                      emergency contact{selected.contactsNotified === 1 ? '' : 's'} notified
                    </p>
                  </div>

                  <div className="border-t border-border pt-3">
                    <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-text-muted">
                      Assigned rider
                    </p>
                    {rider ? (
                      <div className="flex items-center gap-3">
                        <Avatar name={rider.name} size="sm" />
                        <div>
                          <p className="font-semibold text-ink">{rider.name}</p>
                          <p className="text-xs text-text-muted">
                            {rider.plate} · {rider.stage}
                          </p>
                          {rider.rating > 0 ? (
                            <RatingStars
                              value={rider.rating}
                              className="mt-1 origin-left scale-90"
                            />
                          ) : (
                            <p className="text-xs text-text-muted">No ratings yet</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-text-muted">No rider assigned</p>
                    )}
                  </div>
                </div>

                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Response playbook
                </p>
                <ul className="mb-4 space-y-1.5">
                  {PLAYBOOK.map((step) => {
                    const done = doneSteps.includes(step.id);
                    return (
                      <li key={step.id}>
                        <button
                          type="button"
                          onClick={() => toggleStep(step.id)}
                          aria-pressed={done}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition hover:bg-paper"
                        >
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                              done
                                ? 'border-success bg-success text-white'
                                : 'border-border text-transparent'
                            }`}
                            aria-hidden
                          >
                            ✓
                          </span>
                          <span className={done ? 'text-text-muted line-through' : 'text-ink'}>
                            {step.label}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Timeline
                </p>
                {selected.timeline.length > 0 ? (
                  <ol className="mb-4 max-h-40 space-y-3 overflow-y-auto border-l-2 border-border pl-4">
                    {selected.timeline.map((ev, idx) => (
                      <li key={`${ev.at}-${ev.label}-${idx}`} className="relative text-sm">
                        <span
                          className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-danger"
                          aria-hidden
                        />
                        <span className="text-xs text-text-muted">{ev.at}</span>
                        <p className="font-medium text-ink">{ev.label}</p>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mb-4 rounded-md border border-border bg-paper px-3 py-2 text-xs text-text-muted">
                    No timeline events recorded yet.
                  </p>
                )}

                <div className="flex flex-col gap-2">
                  {passengerPhone ? (
                    <a
                      href={`tel:${passengerPhone}`}
                      className="inline-flex min-h-touch w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-base font-semibold text-onPrimary transition-colors hover:bg-primary-muted"
                    >
                      <Phone className="h-4 w-4" aria-hidden />
                      Call passenger ({passengerPhone})
                    </a>
                  ) : (
                    <Button leftIcon={<Phone className="h-4 w-4" />} disabled>
                      Call passenger (no phone)
                    </Button>
                  )}
                  <Button
                    variant="danger"
                    leftIcon={<ShieldAlert className="h-4 w-4" />}
                    disabled={
                      escalate.isPending || isClosed || selected.status === 'escalated'
                    }
                    onClick={() => void handleEscalate()}
                  >
                    {selected.status === 'escalated'
                      ? 'Escalated to police'
                      : escalate.isPending
                        ? 'Escalating…'
                        : 'Escalate to police'}
                  </Button>
                  <Button
                    variant="secondary"
                    leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    disabled={resolve.isPending || isClosed}
                    onClick={() => void handleResolve()}
                  >
                    {selected.status === 'resolved'
                      ? 'Resolved'
                      : resolve.isPending
                        ? 'Resolving…'
                        : 'Mark resolved'}
                  </Button>
                </div>
              </>
            ) : (
              <p className="text-sm text-text-muted">No alert selected.</p>
            )}
          </Card>
        </div>
      )}
    </AdminLayout>
  );
}
