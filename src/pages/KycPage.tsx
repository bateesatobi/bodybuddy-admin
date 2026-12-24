import { useKycAction, useKycPending, useKycUserDetail, useKycUsers } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { KycStatus } from '@boda/types';
import { CheckCircle2, RefreshCw, X, XCircle, ZoomIn } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

function docLabel(type: string) {
  switch (type) {
    case 'national_id_front':
      return 'National ID (Front)';
    case 'national_id_back':
      return 'National ID (Back)';
    case 'national_id':
      return 'National ID';
    case 'passport':
      return 'Passport';
    case 'selfie':
      return 'Selfie';
    default:
      return type.replace(/_/g, ' ');
  }
}

function dataUrl(mime: string, b64: string | null | undefined) {
  if (!b64) return null;
  if (b64.startsWith('data:')) return b64;
  return `data:${mime || 'image/jpeg'};base64,${b64}`;
}

function kycStatusTone(status: KycStatus): 'success' | 'danger' | 'warning' | 'neutral' {
  switch (status) {
    case 'approved':
      return 'success';
    case 'rejected':
      return 'danger';
    case 'pending':
    case 'changes_requested':
      return 'warning';
    case 'none':
    default:
      return 'neutral';
  }
}

export function KycPage() {
  const pending = useKycPending();
  const users = useKycUsers();
  const kycAction = useKycAction();
  const toast = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [tab, setTab] = useState<'pending' | 'all'>('pending');
  const [lightbox, setLightbox] = useState<{ src: string; title: string } | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  const list = tab === 'pending' ? pending.data ?? [] : users.data ?? [];
  const activeId =
    selectedId && list.some((u) => u.userId === selectedId)
      ? selectedId
      : list[0]?.userId ?? null;
  const detail = useKycUserDetail(activeId);
  const selectedSummary = useMemo(
    () => list.find((u) => u.userId === activeId),
    [list, activeId],
  );

  const switchTab = (nextTab: 'pending' | 'all') => {
    setTab(nextTab);
    setSelectedId(null);
  };

  const act = async (action: 'approve' | 'request-changes' | 'reject') => {
    if (!activeId) return;
    try {
      const res = await kycAction.mutateAsync({
        userId: activeId,
        action,
        note: note.trim() || undefined,
      });
      setNote('');
      toast.push({
        tone: action === 'reject' ? 'warning' : 'success',
        title: res.message || 'KYC status updated',
        message: detail.data?.fullName ?? undefined,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'KYC action failed',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  };

  const isError = pending.isError || users.isError || detail.isError;

  return (
    <AdminLayout>
      <PageHeader
        title="KYC verification"
        subtitle="National ID (front & back) or passport + selfie reviews"
      />

      {isError ? (
        <ErrorBanner
          title="Unable to load KYC records"
          message={pending.error?.message || users.error?.message || detail.error?.message}
          onRetry={() => {
            void pending.refetch();
            void users.refetch();
            if (activeId) void detail.refetch();
          }}
        />
      ) : null}

      <div className="mb-4 flex gap-2">
        <Button
          variant={tab === 'pending' ? 'primary' : 'secondary'}
          onClick={() => switchTab('pending')}
        >
          Pending ({pending.data?.length ?? 0})
        </Button>
        <Button
          variant={tab === 'all' ? 'primary' : 'secondary'}
          onClick={() => switchTab('all')}
        >
          All users ({users.data?.length ?? 0})
        </Button>
      </div>

      {(pending.isLoading || users.isLoading) && !list.length ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader
              title="Users"
              subtitle={tab === 'pending' ? 'Awaiting review' : 'Directory'}
            />
            <ul className="max-h-[70vh] space-y-2 overflow-y-auto">
              {list.map((u) => (
                <li key={u.userId}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(u.userId)}
                    aria-pressed={u.userId === activeId}
                    className={`w-full rounded-md border px-3 py-2 text-left transition ${
                      u.userId === activeId
                        ? 'border-map-route bg-primary-soft/25'
                        : 'border-border hover:bg-paper'
                    }`}
                  >
                    <p className="font-semibold text-ink">{u.fullName}</p>
                    <p className="text-xs text-text-muted">
                      {u.role} · {u.phone || u.email || '—'}
                    </p>
                    <div className="mt-1">
                      <Chip tone={kycStatusTone(u.kycStatus)}>
                        {u.kycStatus.replace(/_/g, ' ')}
                      </Chip>
                    </div>
                  </button>
                </li>
              ))}
              {!list.length ? (
                <li className="px-2 py-4 text-sm text-text-muted">No users in this queue.</li>
              ) : null}
            </ul>
          </Card>

          <Card className="lg:col-span-2">
            {detail.isLoading ? (
              <Skeleton className="h-64" />
            ) : !detail.data ? (
              <EmptyState
                title="No user selected"
                description="Select a member from the list to inspect their KYC documents and buddies."
              />
            ) : (
              <>
                <CardHeader
                  title={detail.data.fullName}
                  subtitle={`${detail.data.role} · ${detail.data.phone || '—'} · ${detail.data.email || '—'}`}
                  action={
                    <Chip tone={kycStatusTone(detail.data.kycStatus)}>
                      {detail.data.kycStatus.replace(/_/g, ' ')}
                    </Chip>
                  }
                />
                <div className="mb-4 grid gap-2 text-sm text-text-muted sm:grid-cols-2">
                  <p>Phone verified: {detail.data.phoneVerified ? 'Yes' : 'No'}</p>
                  <p>Email verified: {detail.data.emailVerified ? 'Yes' : 'No'}</p>
                  <p>Active: {detail.data.isActive ? 'Yes' : 'No'}</p>
                  <p>
                    Joined:{' '}
                    {detail.data.createdAt
                      ? new Date(detail.data.createdAt).toLocaleString()
                      : '—'}
                  </p>
                  <p>Pending docs: {selectedSummary?.docsPending ?? detail.data.docsPending}</p>
                  <p>Buddies: {detail.data.buddyCount ?? detail.data.buddies?.length ?? 0}</p>
                </div>

                <div className="mb-6">
                  <h3 className="mb-2 text-sm font-semibold text-ink">Buddy list</h3>
                  {(detail.data.buddies ?? []).length ? (
                    <ul className="space-y-2">
                      {(detail.data.buddies ?? []).map((b) => (
                        <li
                          key={b.id}
                          className="flex items-center justify-between rounded-md border border-border px-3 py-2 text-sm"
                        >
                          <div>
                            <p className="font-medium text-ink">{b.name}</p>
                            <p className="text-xs text-text-muted">
                              {b.phone}
                              {b.relationshipLabel ? ` · ${b.relationshipLabel}` : ''}
                              {b.hasApp ? ' · on app' : ' · no app'}
                            </p>
                          </div>
                          <Chip tone={b.isOnline ? 'success' : 'neutral'}>
                            {b.isOnline ? 'Online' : 'Offline'}
                          </Chip>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-text-muted">No buddies paired yet.</p>
                  )}
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {detail.data.documents.map((doc) => {
                    const src = doc.imageUrl || dataUrl(doc.mimeType, doc.imageBase64);
                    const label = docLabel(doc.docType);
                    return (
                      <div key={doc.id} className="rounded-md border border-border p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <p className="font-medium capitalize text-ink">{label}</p>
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
                        </div>
                        {src ? (
                          <button
                            type="button"
                            onClick={() =>
                              setLightbox({ src, title: `${detail.data.fullName} · ${label}` })
                            }
                            className="group relative block w-full overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-ink"
                            aria-label={`Zoom ${label} image`}
                          >
                            <img
                              src={src}
                              alt={label}
                              className="h-40 w-full rounded-md object-cover transition-transform group-hover:scale-105"
                            />
                            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-pill bg-ink/80 px-2 py-0.5 text-[11px] font-medium text-white">
                              <ZoomIn className="h-3 w-3" aria-hidden />
                              Zoom
                            </span>
                          </button>
                        ) : (
                          <div className="flex h-40 items-center justify-center rounded-md bg-paper text-sm text-text-muted">
                            No image
                          </div>
                        )}
                        {doc.reviewerNote ? (
                          <p className="mt-2 text-xs text-text-muted">{doc.reviewerNote}</p>
                        ) : null}
                      </div>
                    );
                  })}
                  {!detail.data.documents.length ? (
                    <p className="text-sm text-text-muted md:col-span-3">
                      No KYC documents uploaded yet.
                    </p>
                  ) : null}
                </div>

                <div className="mt-6 space-y-3 border-t border-border pt-4">
                  <div className="flex flex-col gap-2 text-sm">
                    <label htmlFor="kyc-decision-note" className="font-medium text-ink">
                      Decision note
                    </label>
                    <textarea
                      id="kyc-decision-note"
                      className="min-h-[88px] rounded-md border border-border-input bg-surface-elevated px-3 py-2 text-ink placeholder:text-text-muted"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional note for the user"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      disabled={kycAction.isPending}
                      onClick={() => void act('approve')}
                    >
                      Approve KYC
                    </Button>
                    <Button
                      variant="secondary"
                      leftIcon={<RefreshCw className="h-4 w-4" />}
                      disabled={kycAction.isPending}
                      onClick={() => void act('request-changes')}
                    >
                      Request changes
                    </Button>
                    <Button
                      variant="danger"
                      leftIcon={<XCircle className="h-4 w-4" />}
                      disabled={kycAction.isPending}
                      onClick={() => void act('reject')}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        </div>
      )}

      {lightbox ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={lightbox.title}
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-lg bg-surface-elevated p-3 shadow-raised"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between gap-4 px-1">
              <p className="text-sm font-semibold capitalize text-ink">{lightbox.title}</p>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-text-muted hover:bg-paper hover:text-ink"
                aria-label="Close image preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={lightbox.src}
              alt={lightbox.title}
              className="max-h-[78vh] w-auto max-w-full rounded-md object-contain"
            />
          </div>
        </div>
      ) : null}
    </AdminLayout>
  );
}
