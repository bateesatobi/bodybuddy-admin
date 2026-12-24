import { usePendingVerifications, useRiders, useVerifyDocAction } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Input } from '@/components/Input';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { cn } from '@/lib/utils';
import { CheckCircle2, FileImage, RefreshCw, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export function RiderVerificationPage() {
  const docs = usePendingVerifications();
  const riders = useRiders();
  const verifyAction = useVerifyDocAction();
  const toast = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [imageBroken, setImageBroken] = useState(false);

  const list = useMemo(() => docs.data ?? [], [docs.data]);
  const selected = useMemo(
    () => list.find((d) => d.id === selectedId) ?? list[0] ?? null,
    [list, selectedId],
  );

  useEffect(() => {
    setImageBroken(false);
  }, [selected?.id]);

  const rider = useMemo(
    () => (selected ? riders.data?.find((r) => r.id === selected.riderId) : undefined),
    [riders.data, selected],
  );

  const act = async (action: 'approve' | 'request-changes' | 'reject') => {
    if (!selected) return;
    try {
      const res = await verifyAction.mutateAsync({
        id: selected.id,
        action,
        note: note.trim() || undefined,
      });
      setNote('');
      toast.push({
        tone: action === 'reject' ? 'warning' : 'success',
        title: res.message || 'Verification updated',
        message: `${selected.type.replace(/_/g, ' ')}${rider ? ` · ${rider.name}` : ''}`,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Verification action failed',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title={rider ? `Verify rider · ${rider.name}` : 'Rider verification'}
        subtitle={
          rider
            ? `Plate ${rider.plate} · ${rider.stage}`
            : `${list.length} pending verification document${list.length === 1 ? '' : 's'}`
        }
      />

      {docs.isError ? (
        <ErrorBanner
          title="Unable to load pending verification documents"
          message={docs.error?.message}
          onRetry={() => void docs.refetch()}
        />
      ) : null}

      {docs.isLoading ? (
        <Skeleton className="h-64" />
      ) : !selected ? (
        <Card>
          <EmptyState
            title="All caught up"
            description="There are no pending rider verification documents awaiting review."
          />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader
              title="Submitted documents"
              subtitle="Select a document to inspect and review"
              action={<Chip tone="warning">{selected.status.replace(/_/g, ' ')}</Chip>}
            />

            <div className="mb-6 overflow-hidden rounded-lg border border-border bg-paper">
              {selected.imageUrl && !imageBroken ? (
                <img
                  src={selected.imageUrl}
                  alt={`${selected.type.replace(/_/g, ' ')} submitted by ${rider?.name ?? 'rider'}`}
                  onError={() => setImageBroken(true)}
                  className="max-h-72 w-full object-contain bg-surface-elevated"
                />
              ) : (
                <div className="flex h-48 flex-col items-center justify-center gap-2 text-sm text-text-muted">
                  <FileImage className="h-8 w-8 opacity-60" aria-hidden />
                  <span>
                    {selected.imageUrl
                      ? 'Document preview could not be loaded.'
                      : 'No document image attached.'}
                  </span>
                </div>
              )}
              {selected.notes ? (
                <p className="border-t border-border px-4 py-2 text-xs text-text-muted">
                  Previous reviewer note: {selected.notes}
                </p>
              ) : null}
            </div>

            <ul className="space-y-2">
              {list.map((doc) => {
                const docRider = riders.data?.find((r) => r.id === doc.riderId);
                const isSelected = doc.id === selected.id;
                return (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(doc.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-md border px-4 py-3 text-left transition',
                        isSelected
                          ? 'border-map-route bg-primary-soft/25'
                          : 'border-border hover:bg-paper',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="font-medium capitalize text-ink">
                          {doc.type.replace(/_/g, ' ')}
                        </p>
                        <p className="truncate text-xs text-text-muted">
                          {docRider ? `${docRider.name} · ${docRider.plate}` : doc.riderId}
                          {doc.submittedAt
                            ? ` · ${new Date(doc.submittedAt).toLocaleDateString()}`
                            : ''}
                        </p>
                      </div>
                      <Chip
                        tone={
                          doc.status === 'approved'
                            ? 'success'
                            : doc.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {doc.status.replace(/_/g, ' ')}
                      </Chip>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <CardHeader title="Decision" subtitle="Safety review" />
            <div className="flex flex-col gap-2 text-sm">
              <label htmlFor="verification-note" className="font-medium text-ink">
                Decision note
              </label>
              <textarea
                id="verification-note"
                className="min-h-[120px] rounded-md border border-border-input bg-surface-elevated px-3 py-2 text-ink placeholder:text-text-muted"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add feedback for the rider (optional for approval)"
              />
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Button
                leftIcon={<CheckCircle2 className="h-4 w-4" />}
                disabled={verifyAction.isPending}
                onClick={() => void act('approve')}
              >
                Approve
              </Button>
              <Button
                variant="secondary"
                leftIcon={<RefreshCw className="h-4 w-4" />}
                disabled={verifyAction.isPending}
                onClick={() => void act('request-changes')}
              >
                Request changes
              </Button>
              <Button
                variant="danger"
                leftIcon={<XCircle className="h-4 w-4" />}
                disabled={verifyAction.isPending}
                onClick={() => void act('reject')}
              >
                Reject
              </Button>
            </div>
            <Input
              className="mt-4"
              label="Assigned stage / vehicle"
              value={rider?.stage ?? 'Unassigned'}
              readOnly
            />
          </Card>
        </div>
      )}
    </AdminLayout>
  );
}
