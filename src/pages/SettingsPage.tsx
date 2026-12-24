import {
  useAdminTeam,
  useCreateEscalationContact,
  useDeleteEscalationContact,
  useEscalationContacts,
  useInviteAdmin,
  useSafetySettings,
  useSaveSafetySetting,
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
import { roleLabel } from '@/store/authStore';
import type { AdminRole } from '@boda/types';
import { createColumnHelper } from '@tanstack/react-table';
import { Plus, Trash2, UserPlus, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';

type TeamRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  twoStep: string;
  status: string;
};

const columnHelper = createColumnHelper<TeamRow>();

const columns = [
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.accessor('email', { header: 'Email' }),
  columnHelper.accessor('role', { header: 'Role' }),
  columnHelper.accessor('twoStep', { header: '2-step' }),
  columnHelper.accessor('status', {
    header: 'Status',
    cell: (c) => (
      <Chip tone={c.getValue() === 'Active' ? 'success' : 'neutral'}>{c.getValue()}</Chip>
    ),
  }),
];

export function SettingsPage() {
  const safety = useSafetySettings();
  const saveSafety = useSaveSafetySetting();
  const escalation = useEscalationContacts();
  const createContact = useCreateEscalationContact();
  const deleteContact = useDeleteEscalationContact();
  const adminTeam = useAdminTeam();
  const inviteAdmin = useInviteAdmin();
  const toast = useToast();

  // Safety rule controlled fields
  const [sosHold, setSosHold] = useState('3 seconds');
  const [autoShare, setAutoShare] = useState('30 seconds');
  const [longStop, setLongStop] = useState('8 minutes');
  const [savingRules, setSavingRules] = useState(false);

  // Escalation contact form
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [contactError, setContactError] = useState<string>();

  // Invite admin modal
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminRole>('support');
  const [invitePassword, setInvitePassword] = useState('');
  const [inviteError, setInviteError] = useState<string>();

  useEffect(() => {
    if (!safety.data) return;
    const map = Object.fromEntries(safety.data.map((r) => [r.key, r.value]));
    if (map.sos_hold) setSosHold(map.sos_hold);
    if (map.auto_share) setAutoShare(map.auto_share);
    if (map.long_stop) setLongStop(map.long_stop);
  }, [safety.data]);

  useEffect(() => {
    if (!inviteOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInviteOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [inviteOpen]);

  const teamRows: TeamRow[] = useMemo(
    () =>
      (adminTeam.data ?? []).map((member) => ({
        id: member.id,
        name: member.full_name || member.email,
        email: member.email,
        role: roleLabel(member.role),
        twoStep: 'Required',
        status: member.is_active ? 'Active' : 'Inactive',
      })),
    [adminTeam.data],
  );

  const handleSaveRules = async (e: FormEvent) => {
    e.preventDefault();
    setSavingRules(true);
    try {
      await Promise.all([
        saveSafety.mutateAsync({ key: 'sos_hold', value: sosHold.trim() || '3 seconds' }),
        saveSafety.mutateAsync({ key: 'auto_share', value: autoShare.trim() || '30 seconds' }),
        saveSafety.mutateAsync({ key: 'long_stop', value: longStop.trim() || '8 minutes' }),
      ]);
      toast.push({
        tone: 'success',
        title: 'Safety rules saved',
        message: 'Updated SOS hold, auto-share, and long-stop thresholds.',
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Unable to save safety rules',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setSavingRules(false);
    }
  };

  const handleAddContact = async (e: FormEvent) => {
    e.preventDefault();
    setContactError(undefined);
    if (!contactName.trim() || !contactPhone.trim()) {
      setContactError('Name and phone number are required.');
      return;
    }
    try {
      await createContact.mutateAsync({
        name: contactName.trim(),
        phone: contactPhone.trim(),
        org: contactOrg.trim() || undefined,
        priority: (escalation.data?.length ?? 0) + 1,
      });
      toast.push({
        tone: 'success',
        title: 'Escalation contact added',
        message: `${contactName.trim()} · ${contactPhone.trim()}`,
      });
      setContactName('');
      setContactPhone('');
      setContactOrg('');
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Failed to add contact.');
    }
  };

  const handleDeleteContact = async (id: string, name: string) => {
    try {
      await deleteContact.mutateAsync(id);
      toast.push({
        tone: 'success',
        title: 'Escalation contact removed',
        message: name,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Failed to remove contact',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    }
  };

  const handleInviteAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setInviteError(undefined);
    if (!inviteName.trim() || !inviteEmail.trim()) {
      setInviteError('Full name and work email are required.');
      return;
    }
    if (invitePassword.length < 8) {
      setInviteError('Temporary password must be at least 8 characters.');
      return;
    }
    try {
      await inviteAdmin.mutateAsync({
        full_name: inviteName.trim(),
        email: inviteEmail.trim(),
        role: inviteRole,
        temporary_password: invitePassword,
      });
      toast.push({
        tone: 'success',
        title: 'Admin invited',
        message: `${inviteName.trim()} (${roleLabel(inviteRole)})`,
      });
      setInviteName('');
      setInviteEmail('');
      setInviteRole('support');
      setInvitePassword('');
      setInviteOpen(false);
    } catch (err) {
      setInviteError(err instanceof Error ? err.message : 'Failed to invite admin.');
    }
  };

  const hasError = safety.isError || escalation.isError || adminTeam.isError;

  return (
    <AdminLayout>
      <PageHeader title="Settings" subtitle="Safety rules, escalation contacts, and admin team" />

      {hasError ? (
        <ErrorBanner
          title="Unable to load some settings"
          message={
            safety.error?.message || escalation.error?.message || adminTeam.error?.message
          }
          onRetry={() => {
            void safety.refetch();
            void escalation.refetch();
            void adminTeam.refetch();
          }}
        />
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Safety rules" subtitle="Configured thresholds for trip safety" />
          {safety.isLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <form onSubmit={handleSaveRules} className="space-y-3">
              <Input
                label="SOS hold time"
                value={sosHold}
                onChange={(e) => setSosHold(e.target.value)}
                required
              />
              <Input
                label="Auto-share after"
                value={autoShare}
                onChange={(e) => setAutoShare(e.target.value)}
                required
              />
              <Input
                label="Long-stop minutes"
                value={longStop}
                onChange={(e) => setLongStop(e.target.value)}
                required
              />
              <Input label="Require second helmet" value="Yes · enforced" readOnly />
              <Button type="submit" variant="secondary" disabled={savingRules}>
                {savingRules ? 'Saving…' : 'Save rules'}
              </Button>
            </form>
          )}
        </Card>

        <Card>
          <CardHeader title="Escalation contacts" subtitle="Emergency dispatch routing" />
          {escalation.isLoading ? (
            <Skeleton className="h-40" />
          ) : (escalation.data ?? []).length === 0 ? (
            <EmptyState
              title="No escalation contacts"
              description="Add emergency police, medical, or safety desk contacts below."
              className="py-6"
            />
          ) : (
            <ul className="mb-4 space-y-2 text-sm">
              {(escalation.data ?? []).map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between gap-2 rounded-md border border-border px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-ink">
                      {c.name}
                      {c.org ? ` · ${c.org}` : ''}
                    </p>
                    <p className="text-xs text-text-muted">{c.phone}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Remove ${c.name}`}
                    disabled={deleteContact.isPending}
                    onClick={() => void handleDeleteContact(c.id, c.name)}
                    leftIcon={<Trash2 className="h-4 w-4 text-danger" />}
                  >
                    Remove
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleAddContact} className="mt-4 space-y-3 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Add escalation contact
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Contact name"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Kampala Police Desk"
              />
              <Input
                label="Phone"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="e.g. 999 or +256..."
              />
            </div>
            <Input
              label="Organization (optional)"
              value={contactOrg}
              onChange={(e) => setContactOrg(e.target.value)}
              placeholder="e.g. Emergency Response"
            />
            {contactError ? (
              <p
                role="alert"
                className="rounded-md border border-danger/25 bg-danger-bg px-3 py-2 text-sm text-danger-fg"
              >
                {contactError}
              </p>
            ) : null}
            <Button
              type="submit"
              size="sm"
              variant="secondary"
              leftIcon={<Plus className="h-4 w-4" />}
              disabled={createContact.isPending}
            >
              {createContact.isPending ? 'Adding…' : 'Add contact'}
            </Button>
          </form>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Admin team"
          subtitle="Operators with dashboard access"
          action={
            <Button
              size="sm"
              leftIcon={<UserPlus className="h-4 w-4" />}
              onClick={() => {
                setInviteError(undefined);
                setInviteOpen(true);
              }}
            >
              Invite
            </Button>
          }
        />
        {adminTeam.isLoading ? (
          <Skeleton className="h-48" />
        ) : (
          <DataTable
            data={teamRows}
            columns={columns}
            pageSize={6}
            empty={
              <EmptyState
                title="No admin accounts loaded"
                description="Invite operators to grant access to safety and fleet operations."
              />
            }
          />
        )}
      </Card>

      {inviteOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invite-admin-title"
        >
          <Card className="w-full max-w-md" padding="lg">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 id="invite-admin-title" className="text-lg font-bold text-ink">
                Invite admin operator
              </h2>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-text-muted hover:bg-paper hover:text-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleInviteAdmin} className="space-y-4">
              <Input
                label="Full name"
                required
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
                placeholder="e.g. Grace Namukasa"
              />
              <Input
                label="Work email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="grace@bodybuddy.app"
              />
              <div className="flex flex-col gap-1.5 text-sm">
                <label htmlFor="invite-role" className="font-medium text-ink">
                  Role
                </label>
                <select
                  id="invite-role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value as AdminRole)}
                  className="min-h-touch w-full rounded-md border border-border-input bg-surface-elevated px-3 text-base text-ink"
                >
                  <option value="support">Support</option>
                  <option value="safety_agent">Safety agent</option>
                  <option value="super_admin">Super admin</option>
                </select>
              </div>
              <Input
                label="Temporary password"
                type="password"
                required
                minLength={8}
                value={invitePassword}
                onChange={(e) => setInvitePassword(e.target.value)}
                hint="Minimum 8 characters. Two-step OTP is required on login."
              />
              {inviteError ? (
                <p
                  role="alert"
                  className="rounded-md border border-danger/25 bg-danger-bg px-3 py-2 text-sm text-danger-fg"
                >
                  {inviteError}
                </p>
              ) : null}
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setInviteOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={inviteAdmin.isPending}>
                  {inviteAdmin.isPending ? 'Inviting…' : 'Send invite'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </AdminLayout>
  );
}
