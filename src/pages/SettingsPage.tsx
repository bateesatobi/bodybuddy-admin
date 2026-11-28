import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Input } from '@/components/Input';
import { DataTable } from '@/components/admin/DataTable';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockAdminUsers } from '@boda/mock';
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

const teamRows: TeamRow[] = mockAdminUsers.map((member) => ({
  id: member.id,
  name: member.name,
  email: member.email,
  role: member.role === 'super_admin' ? 'Super admin' : member.role === 'safety_agent' ? 'Safety agent' : 'Support',
  twoStep: 'Required',
  status: 'Active',
}));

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
  return (
    <AdminLayout>
      <PageHeader title="Settings" subtitle="Safety rules and admin team" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Safety rules" subtitle="Platform defaults for Kampala" />
          <div className="space-y-3">
            <Input label="SOS hold time" defaultValue="3 seconds" />
            <Input label="Auto-share after" defaultValue="30 seconds" />
            <Input label="Long-stop minutes" defaultValue="8 minutes" />
            <Input label="Require second helmet" defaultValue="Yes · enforced" readOnly />
            <Button variant="secondary">Save rules</Button>
          </div>
        </Card>

        <Card>
          <CardHeader title="Escalation contacts" subtitle="Emergency routing" />
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between rounded-md border border-border px-3 py-2">
              <span className="font-medium text-ink">Police</span>
              <span className="font-semibold text-ink">999 / 112</span>
            </li>
            <li className="flex justify-between rounded-md border border-border px-3 py-2">
              <span className="font-medium text-ink">Safety lead</span>
              <span className="text-text-muted">safety@bodybuddy.ug</span>
            </li>
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader
          title="Admin team"
          subtitle="Workspace access"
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