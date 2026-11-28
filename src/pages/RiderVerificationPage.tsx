import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Input } from '@/components/Input';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';

const documents = [
  { label: 'Driving permit', status: 'Valid', tone: 'success' as const },
  { label: 'Plate', status: 'Matches', tone: 'success' as const },
  { label: 'Helmet', status: 'Missing 2nd helmet', tone: 'danger' as const },
  { label: 'Insurance', status: 'Expires soon', tone: 'warning' as const },
];

export function RiderVerificationPage() {
  return (
    <AdminLayout>
      <PageHeader title="Verify rider · Grace Nakato" subtitle="Plate UBM 077C · Stage Makerere" />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Documents"
            subtitle="Submitted for Kampala onboarding"
            action={<Chip tone="warning">Pending</Chip>}
          />
          <ul className="space-y-3">
            {documents.map((doc) => (
              <li
                key={doc.label}
                className="flex items-center justify-between rounded-md border border-border px-4 py-3"
              >
                <span className="font-medium text-ink">{doc.label}</span>
                <Chip tone={doc.tone}>{doc.status}</Chip>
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
              defaultValue="Second helmet is required before approval."
            />
          </label>
          <div className="mt-4 flex flex-col gap-2">
            <Button leftIcon={<CheckCircle2 className="h-4 w-4" />}>Approve</Button>
            <Button variant="secondary" leftIcon={<RefreshCw className="h-4 w-4" />}>
              Request changes
            </Button>
            <Button variant="danger" leftIcon={<XCircle className="h-4 w-4" />}>
              Reject
            </Button>
          </div>
          <Input className="mt-4" label="Assign stage" defaultValue="Makerere" readOnly />
        </Card>
      </div>
    </AdminLayout>
  );
}