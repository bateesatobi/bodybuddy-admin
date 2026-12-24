import {
  useCreateTrainingModule,
  useSendTrainingReminders,
  useTrainingModules,
  useTrainingRenewals,
} from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Input } from '@/components/Input';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { DataTable } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { TrainingRenewal } from '@boda/types';
import { createColumnHelper } from '@tanstack/react-table';
import { Mail, Plus, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';

const renewalHelper = createColumnHelper<TrainingRenewal>();

export function TrainingPage() {
  const modules = useTrainingModules();
  const renewals = useTrainingRenewals();
  const createModule = useCreateTrainingModule();
  const sendReminders = useSendTrainingReminders();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('15');
  const [isRequired, setIsRequired] = useState(true);
  const [formError, setFormError] = useState<string>();

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen]);

  const handleSendReminder = useCallback(
    async (riderName?: string) => {
      try {
        const res = await sendReminders.mutateAsync();
        toast.push({
          tone: 'success',
          title: res.message || 'Training reminders sent',
          message: riderName ? `Reminder queued for ${riderName}` : 'Overdue riders notified',
        });
      } catch (err) {
        toast.push({
          tone: 'error',
          title: 'Unable to send reminders',
          message: err instanceof Error ? err.message : 'Please try again.',
        });
      }
    },
    [sendReminders, toast],
  );

  const renewalColumns = useMemo(
    () => [
      renewalHelper.accessor('riderName', { header: 'Rider' }),
      renewalHelper.accessor('moduleTitle', { header: 'Module' }),
      renewalHelper.accessor('expiresAt', {
        header: 'Due / expires',
        cell: (c) => {
          const val = c.getValue();
          return val ? new Date(val).toLocaleDateString() : '—';
        },
      }),
      renewalHelper.accessor('status', {
        header: 'Status',
        cell: (c) => {
          const status = c.getValue();
          return (
            <Chip
              tone={
                status === 'overdue' ? 'danger' : status === 'due' ? 'warning' : 'success'
              }
            >
              {status === 'overdue' ? 'Overdue' : status === 'due' ? 'Due' : 'Certified'}
            </Chip>
          );
        },
      }),
      renewalHelper.display({
        id: 'action',
        header: 'Action',
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            leftIcon={<Mail className="h-4 w-4" />}
            disabled={sendReminders.isPending || row.original.status === 'completed'}
            onClick={() => void handleSendReminder(row.original.riderName)}
          >
            Send reminder
          </Button>
        ),
      }),
    ],
    [handleSendReminder, sendReminders.isPending],
  );

  const handleCreateModule = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(undefined);
    const dur = Number(durationMinutes);
    if (!title.trim()) {
      setFormError('Module title is required.');
      return;
    }
    if (Number.isNaN(dur) || dur < 1 || dur > 480) {
      setFormError('Duration must be between 1 and 480 minutes.');
      return;
    }
    try {
      await createModule.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        duration_minutes: dur,
        is_required: isRequired,
      });
      toast.push({
        tone: 'success',
        title: 'Training module created',
        message: title.trim(),
      });
      setTitle('');
      setDescription('');
      setDurationMinutes('15');
      setIsRequired(true);
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create training module.');
    }
  };

  const moduleList = modules.data ?? [];
  const renewalList = renewals.data ?? [];
  const certifiedCount = renewalList.filter((r) => r.status === 'completed').length;
  const dueCount = renewalList.filter((r) => r.status === 'due').length;
  const overdueCount = renewalList.filter((r) => r.status === 'overdue').length;

  return (
    <AdminLayout>
      <PageHeader
        title="Training and compliance"
        subtitle="Safety modules and rider certification renewals"
        actions={
          <>
            <Button
              variant="secondary"
              leftIcon={<Mail className="h-4 w-4" />}
              disabled={sendReminders.isPending}
              onClick={() => void handleSendReminder()}
            >
              Send reminders
            </Button>
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
              New module
            </Button>
          </>
        }
      />

      {modules.isError || renewals.isError ? (
        <ErrorBanner
          title="Unable to load training data"
          message={modules.error?.message || renewals.error?.message}
          onRetry={() => {
            void modules.refetch();
            void renewals.refetch();
          }}
        />
      ) : null}

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {modules.isLoading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : moduleList.length === 0 ? (
          <Card className="md:col-span-2 xl:col-span-4">
            <EmptyState
              title="No training modules yet"
              description="Create a safety module so riders can complete required certifications."
              actionLabel="New module"
              onAction={() => setModalOpen(true)}
            />
          </Card>
        ) : (
          moduleList.map((mod) => (
            <Card key={mod.id}>
              <CardHeader
                title={mod.title}
                subtitle={mod.description || (mod.is_required ? 'Required module' : 'Optional module')}
                action={mod.is_required ? <Chip tone="primary">Required</Chip> : null}
              />
              <p className="text-3xl font-bold text-ink">{mod.duration_minutes} min</p>
            </Card>
          ))
        )}
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <Chip tone="success">Certified ({certifiedCount})</Chip>
        <Chip tone="warning">Due ({dueCount})</Chip>
        <Chip tone="danger">Overdue ({overdueCount})</Chip>
      </div>

      <Card>
        <CardHeader title="Renewal queue" subtitle="Rider certification progress and expiries" />
        {renewals.isLoading ? (
          <Skeleton className="h-48" />
        ) : (
          <DataTable
            data={renewalList}
            columns={renewalColumns}
            pageSize={6}
            empty={
              <EmptyState
                title="No training renewals yet"
                description="Rider module progress and upcoming renewals will appear here."
              />
            }
          />
        )}
      </Card>

      {modalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-module-title"
        >
          <Card className="w-full max-w-md" padding="lg">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 id="new-module-title" className="text-lg font-bold text-ink">
                New training module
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
            <form onSubmit={handleCreateModule} className="space-y-4">
              <Input
                label="Module title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Defensive night riding"
              />
              <div className="flex flex-col gap-1.5 text-sm">
                <label htmlFor="module-description" className="font-medium text-ink">
                  Description
                </label>
                <textarea
                  id="module-description"
                  className="min-h-[88px] rounded-md border border-border-input bg-surface-elevated px-3 py-2 text-ink placeholder:text-text-muted"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Key safety outcomes covered in this module"
                />
              </div>
              <Input
                label="Duration (minutes)"
                type="number"
                min={1}
                max={480}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
              />
              <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
                <input
                  type="checkbox"
                  checked={isRequired}
                  onChange={(e) => setIsRequired(e.target.checked)}
                  className="h-4 w-4 rounded border-border-input accent-primary"
                />
                Required for active riders
              </label>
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
                <Button type="submit" disabled={createModule.isPending}>
                  {createModule.isPending ? 'Creating…' : 'Create module'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </AdminLayout>
  );
}
