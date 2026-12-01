import { usePendingVerifications, useRiders } from '@/api/hooks';
import { fetchJson } from '@/api/client';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Input } from '@/components/Input';
import { Skeleton } from '@/components/Skeleton';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

export function RiderVerificationPage() {
  const docs = usePendingVerifications();
  const riders = useRiders();
  const qc = useQueryClient();
  const [note, setNote] = useState('Second helmet is required before approval.');
  const [busy, setBusy] = useState(false);

  const selected = docs.data?.[0];
  const rider = useMemo(
    () => riders.data?.find((r) => r.id === selected?.riderId),
    [riders.data, selected?.riderId],
  );

  const act = async (action: 'approve' | 'request-changes' | 'reject') => {
    if (!selected) return;
    setBusy(true);
    try {
      const q = action === 'approve' ? '' : `?note=${encodeURIComponent(note)}`;
      await fetchJson(`/v1/admin/verifications/${selected.id}/${action}${q}`, { method: 'POST' });
      await qc.invalidateQueries({ queryKey: ['verifications'] });
      await qc.invalidateQueries({ queryKey: ['riders'] });
      await qc.invalidateQueries({ queryKey: ['kpis'] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title={rider ? `Verify rider · ${rider.name}` : 'Rider verification'}
        subtitle={
          rider
            ? `Plate ${rider.plate} · ${rider.stage}`
            : `${docs.data?.length ?? 0} pending from database`
        }
      />

      {docs.isLoading ? (
        <Skeleton className="h-64" />
      ) : !selected ? (
        <Card>
          <p className="p-4 text-sm text-text-muted">No pending verification documents.</p>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader
              title="Documents"
              subtitle="Submitted for review"
              action={<Chip tone="warning">{selected.status}</Chip>}
            />
            <ul className="space-y-3">
              {(docs.data ?? []).map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between rounded-md border border-border px-4 py-3"
                >
                  <span className="font-medium text-ink">{doc.type.replace('_', ' ')}</span>
                  <Chip
                    tone={
                      doc.status === 'approved'
                        ? 'success'
                        : doc.status === 'rejected'
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {doc.status}
                  </Chip>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Decision" subtitle="Safety review" />
            <label className="flex flex-col gap-2 text-sm">
              <span className="font-medium text-ink">Decision note</span>
              <textarea
                className="min-h-[120px] rounded-md border border-border-input bg-surface-elevated px-3 py-2 text-ink"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                disabled={busy}
                onClick={() => void act('approve')}
              >
                Approve
              </Button>
              <Button
                variant="secondary"
                leftIcon={<RefreshCw className="h-4 w-4" />}
                disabled={busy}
                onClick={() => void act('request-changes')}
              >
                Request changes
              </Button>
              <Button
                variant="danger"
                leftIcon={<XCircle className="h-4 w-4" />}
                disabled={busy}
                onClick={() => void act('reject')}
              >
                Reject
              </Button>
            </div>
            <Input className="mt-4" label="Assign stage" defaultValue={rider?.stage ?? 'Kampala'} readOnly />
          </Card>
        </div>
      )}
    </AdminLayout>
  );
}
