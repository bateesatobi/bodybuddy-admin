import { fetchJson } from '@/api/client';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Input } from '@/components/Input';
import { DataTable } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useAuthStore } from '@/store/authStore';
import { useQuery } from '@tanstack/react-query';
import { createColumnHelper } from '@tanstack/react-table';
import { UserPlus } from 'lucide-react';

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
    cell: (c) => <Chip tone="success">{c.getValue()}</Chip>,
  }),
];

export function SettingsPage() {
  const me = useAuthStore((s) => s.user);
  const safety = useQuery({
    queryKey: ['settings', 'safety'],
    queryFn: () => fetchJson<Array<{ key: string; value: string }>>('/v1/admin/settings/safety'),
  });
  const escalation = useQuery({
    queryKey: ['settings', 'escalation'],
    queryFn: () =>
      fetchJson<Array<{ id: string; name: string; phone: string; org?: string }>>(
        '/v1/admin/settings/escalation',
      ),
  });

  const byKey = Object.fromEntries((safety.data ?? []).map((r) => [r.key, r.value]));
  const teamRows: TeamRow[] = me
    ? [
        {
          id: me.id,
          name: me.name,
          email: me.email,
          role:
            me.role === 'super_admin'
              ? 'Super admin'
              : me.role === 'safety_agent'
                ? 'Safety agent'
                : 'Support',
          twoStep: 'Required',
          status: 'Active',
        },
      ]
    : [];

  return (
    <AdminLayout>
      <PageHeader title="Settings" subtitle="Safety rules and admin team" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Safety rules" subtitle="Loaded from database when set" />
          <div className="space-y-3">
            <Input label="SOS hold time" defaultValue={byKey.sos_hold ?? '3 seconds'} key={byKey.sos_hold} />
            <Input
              label="Auto-share after"
              defaultValue={byKey.auto_share ?? '30 seconds'}
              key={byKey.auto_share}
            />
            <Input
              label="Long-stop minutes"
              defaultValue={byKey.long_stop ?? '8 minutes'}
              key={byKey.long_stop}
            />
            <Input label="Require second helmet" defaultValue="Yes · enforced" readOnly />
            <Button variant="secondary">Save rules</Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Escalation contacts" subtitle="Emergency routing" />
          <ul className="space-y-3 text-sm">
            {(escalation.data ?? []).length === 0 ? (
              <>
                <li className="flex justify-between rounded-md border border-border px-3 py-2">
                  <span className="font-medium text-ink">Police</span>
                  <span className="font-semibold text-ink">999 / 112</span>
                </li>
                <li className="flex justify-between rounded-md border border-border px-3 py-2">
                  <span className="font-medium text-ink">Safety lead</span>
                  <span className="text-text-muted">safety@bodybuddy.ug</span>
                </li>
              </>
            ) : (
              (escalation.data ?? []).map((c) => (
                <li
                  key={c.id}
                  className="flex justify-between rounded-md border border-border px-3 py-2"
                >
                  <span className="font-medium text-ink">
                    {c.name}
                    {c.org ? ` · ${c.org}` : ''}
                  </span>
                  <span className="font-semibold text-ink">{c.phone}</span>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Admin team"
          subtitle="Signed-in operators"
          action={
            <Button size="sm" leftIcon={<UserPlus className="h-4 w-4" />}>
              Invite
            </Button>
          }
        />
        <DataTable data={teamRows} columns={columns} pageSize={6} />
      </Card>
    </AdminLayout>
  );
}
