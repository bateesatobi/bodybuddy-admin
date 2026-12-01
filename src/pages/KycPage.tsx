import { fetchJson } from '@/api/client';
import { useKycPending, useKycUserDetail, useKycUsers } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Skeleton } from '@/components/Skeleton';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';

function docLabel(type: string) {
  return type.replace(/_/g, ' ');
}

function dataUrl(mime: string, b64: string | null | undefined) {
  if (!b64) return null;
  if (b64.startsWith('data:')) return b64;
  return `data:${mime || 'image/jpeg'};base64,${b64}`;
}

export function KycPage() {
  const pending = useKycPending();
  const users = useKycUsers();
  const qc = useQueryClient();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<'pending' | 'all'>('pending');

  const list = tab === 'pending' ? pending.data ?? [] : users.data ?? [];
  const activeId = selectedId ?? list[0]?.userId ?? null;
  const detail = useKycUserDetail(activeId);
  const selectedSummary = useMemo(
    () => list.find((u) => u.userId === activeId),
    [list, activeId],
  );

  const act = async (action: 'approve' | 'request-changes' | 'reject') => {
    if (!activeId) return;
    setBusy(true);
    try {
      await fetchJson(`/v1/admin/kyc/users/${activeId}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ note }),
      });
      await qc.invalidateQueries({ queryKey: ['kyc'] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout>
      <PageHeader
        title="KYC verification"
        subtitle="National ID, passport, and selfie reviews (base64 stored)"
      />

      <div className="mb-4 flex gap-2">
        <Button variant={tab === 'pending' ? 'primary' : 'secondary'} onClick={() => setTab('pending')}>
          Pending ({pending.data?.length ?? 0})
        </Button>
        <Button variant={tab === 'all' ? 'primary' : 'secondary'} onClick={() => setTab('all')}>
          All users ({users.data?.length ?? 0})
        </Button>
      </div>

      {(pending.isLoading || users.isLoading) && !list.length ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader title="Users" subtitle={tab === 'pending' ? 'Awaiting review' : 'Directory'} />
            <ul className="max-h-[70vh] space-y-2 overflow-y-auto">
              {list.map((u) => (
                <li key={u.userId}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(u.userId)}
                    className={`w-full rounded-md border px-3 py-2 text-left transition ${
                      u.userId === activeId
                        ? 'border-map-route bg-surface-elevated'
                        : 'border-border hover:bg-surface-elevated/60'
                    }`}
                  >
                    <p className="font-semibold text-ink">{u.fullName}</p>
                    <p className="text-xs text-text-muted">
                      {u.role} · {u.phone || u.email || '—'}
                    </p>
                    <div className="mt-1">
                      <Chip
                        tone={
                          u.kycStatus === 'approved'
                            ? 'success'
                            : u.kycStatus === 'rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {u.kycStatus}
                      </Chip>
                    </div>
                  </button>
                </li>
              ))}
              {!list.length ? (
                <li className="px-2 py-4 text-sm text-text-muted">No users in this list.</li>
              ) : null}
            </ul>
          </Card>

          <Card className="lg:col-span-2">
            {detail.isLoading ? (
              <Skeleton className="h-64" />
            ) : !detail.data ? (
              <p className="p-4 text-sm text-text-muted">Select a user to view KYC details.</p>
            ) : (
              <>
                <CardHeader
                  title={detail.data.fullName}
                  subtitle={`${detail.data.role} · ${detail.data.phone || '—'} · ${detail.data.email || '—'}`}
                  action={<Chip tone="warning">{detail.data.kycStatus}</Chip>}
                />
                <div className="mb-4 grid gap-2 text-sm text-text-muted sm:grid-cols-2">
                  <p>Phone verified: {detail.data.phoneVerified ? 'Yes' : 'No'}</p>
                  <p>Email verified: {detail.data.emailVerified ? 'Yes' : 'No'}</p>
                  <p>Active: {detail.data.isActive ? 'Yes' : 'No'}</p>
                  <p>Joined: {detail.data.createdAt ? new Date(detail.data.createdAt).toLocaleString() : '—'}</p>
                  <p>Pending docs: {selectedSummary?.docsPending ?? 0}</p>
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
                          <Chip tone={b.isOnline ? 'success' : 'warning'}>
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
                    const src = dataUrl(doc.mimeType, doc.imageBase64);
                    return (
                      <div key={doc.id} className="rounded-md border border-border p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <p className="font-medium capitalize text-ink">{docLabel(doc.docType)}</p>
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
                        </div>
                        {src ? (
                          <img
                            src={src}
                            alt={doc.docType}
                            className="h-40 w-full rounded-md object-cover"
                          />
                        ) : (
                          <div className="flex h-40 items-center justify-center rounded-md bg-surface-elevated text-sm text-text-muted">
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
                    <p className="text-sm text-text-muted">No KYC documents uploaded yet.</p>
                  ) : null}
                </div>

                <div className="mt-6 space-y-3 border-t border-border pt-4">
                  <label className="flex flex-col gap-2 text-sm">
                    <span className="font-medium text-ink">Decision note</span>
                    <textarea
                      className="min-h-[88px] rounded-md border border-border-input bg-surface-elevated px-3 py-2 text-ink"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Optional note for the user"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      leftIcon={<CheckCircle2 className="h-4 w-4" />}
                      disabled={busy}
                      onClick={() => void act('approve')}
                    >
                      Approve KYC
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
                </div>
              </>
            )}
          </Card>
        </div>
      )}
    </AdminLayout>
  );
}
