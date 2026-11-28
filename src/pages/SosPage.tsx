import { useOpenSos, useResolveSos, useRiders, useSosAlerts } from '@/api/hooks';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { RatingStars } from '@/components/RatingStars';
import { useToast } from '@/components/Toast';
import { LiveMap } from '@/components/admin/LiveMap';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockPassengers } from '@boda/mock';
import { CheckCircle2, Phone, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';

const PLAYBOOK = [
  { id: 'call', label: 'Call passenger' },
  { id: 'contacts', label: 'Confirm contacts reached' },
  { id: 'location', label: 'Verify live location' },
  { id: 'escalate', label: 'Escalate if no response' },
] as const;

export function SosPage() {
  const alerts = useSosAlerts();
  const open = useOpenSos();
  const riders = useRiders();
  const resolve = useResolveSos();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playbookDone, setPlaybookDone] = useState<Record<string, string[]>>({});

  const boardAlerts = useMemo(() => {
    const list = alerts.data ?? [];
    const order = ['Ntinda', 'Kololo', 'Wandegeya', 'Bugolobi'];
    return [...list].sort((a, b) => order.indexOf(a.locationName) - order.indexOf(b.locationName));
  }, [alerts.data]);

  const selected =
    boardAlerts.find((a) => a.id === selectedId) ??
    boardAlerts.find((a) => a.status === 'active') ??
    boardAlerts[0];

  const rider = riders.data?.find((r) => r.id === selected?.riderId);
  const passenger = mockPassengers.find((p) => p.id === selected?.passengerId);
  const doneSteps = selected ? playbookDone[selected.id] ?? [] : [];

  const openCount = open.data?.length ?? 2;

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

  return (
    <AdminLayout>
      <PageHeader
        title="Panic command center"
        subtitle={`${openCount} open · average response 1m 40s`}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader title="Alert list" subtitle="Kampala incidents" />
          <ul className="max-h-[520px] space-y-2 overflow-y-auto">
            {boardAlerts.map((alert) => (
              <li key={alert.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(alert.id)}
                  className="w-full rounded-md border border-border p-3 text-left transition hover:border-danger/40 hover:bg-danger-bg/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{alert.locationName}</span>
                    <div className="flex items-center gap-1">
                      {alert.silent ? <Chip tone="warning">Silent</Chip> : null}
                      <Chip
                        tone={
                          alert.status === 'resolved'
                            ? 'success'
                            : alert.status === 'active'
                              ? 'danger'
                              : 'warning'
                        }
                        dot={alert.status === 'active'}
                      >
                        {alert.status === 'active'
                          ? 'Active'
                          : alert.status === 'resolved'
                            ? 'Resolved'
                            : alert.status}
                      </Chip>
                    </div>
                  </div>
                </button>
              </li>
            ))}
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
          <CardHeader title="Incident panel" subtitle={selected?.locationName ?? 'Select an alert'} />
          {selected ? (
            <>
              <div className="mb-4 space-y-3 rounded-md border border-border bg-paper px-3 py-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Passenger</p>
                  <p className="font-semibold text-ink">{passenger?.name ?? 'Sari Putri'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Avatar name={rider?.name ?? 'Moses Okello'} size="sm" />
                  <div>
                    <p className="font-semibold text-ink">{rider?.name ?? 'Moses Okello'}</p>
                    <p className="text-xs text-text-muted">{rider?.plate ?? 'UBL 482K'}</p>
                    <RatingStars value={rider?.rating ?? 4.8} className="mt-1 scale-90 origin-left" />
                  </div>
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
                        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition hover:bg-paper"
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10px] font-bold ${
                            done
                              ? 'border-success bg-success text-white'
                              : 'border-border text-transparent'
                          }`}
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

              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">Timeline</p>
              <ol className="mb-4 max-h-40 space-y-3 overflow-y-auto border-l-2 border-border pl-4">
                {(selected.timeline.length
                  ? selected.timeline
                  : [
                      { at: '12:41', label: 'SOS held 3 sec' },
                      { at: '12:41', label: 'Contacts notified' },
                      { at: '12:42', label: 'Audio recording' },
                      { at: '12:43', label: 'Admin opened case' },
                    ]
                ).map((ev) => (
                  <li key={`${ev.at}-${ev.label}`} className="relative text-sm">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-danger" />
                    <span className="text-xs text-text-muted">{ev.at}</span>
                    <p className="font-medium text-ink">{ev.label}</p>
                  </li>
                ))}
              </ol>
              <div className="flex flex-col gap-2">
                <Button leftIcon={<Phone className="h-4 w-4" />}>Call passenger</Button>
                <Button variant="danger" leftIcon={<ShieldAlert className="h-4 w-4" />}>
                  Escalate to police
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  disabled={resolve.isPending || selected.status === 'resolved'}
                  onClick={async () => {
                    await resolve.mutateAsync(selected.id);
                    toast.push({ tone: 'success', title: 'Incident resolved', message: selected.locationName });
                  }}
                >
                  Mark resolved
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-text-muted">No alert selected</p>
          )}
        </Card>
      </div>
    </AdminLayout>
  );
}
