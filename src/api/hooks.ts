import { fetchJson } from '@/api/client';
import type {
  AdminKycUserDetail,
  AdminKycUserSummary,
  AdminRole,
  AdminTeamMember,
  AdminUser,
  EscalationContact,
  Payout,
  Rider,
  ScoreWeights,
  SosAlert,
  TrainingRenewal,
  Trip,
  VerificationDoc,
} from '@boda/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

type ApiKycSummary = {
  user_id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  role: 'passenger' | 'rider';
  kyc_status: AdminKycUserSummary['kycStatus'];
  docs_pending: number;
  submitted_at?: string | null;
};

type ApiKycDetail = ApiKycSummary & {
  avatar_url?: string | null;
  phone_verified: boolean;
  email_verified: boolean;
  is_active: boolean;
  created_at?: string | null;
  buddy_count?: number;
  buddies?: Array<{
    id: string;
    name: string;
    phone: string;
    relationship_label?: string | null;
    linked_user_id?: string | null;
    is_online: boolean;
    has_app: boolean;
  }>;
  documents: Array<{
    id: string;
    doc_type: AdminKycUserDetail['documents'][number]['docType'];
    status: AdminKycUserDetail['documents'][number]['status'];
    mime_type: string;
    reviewer_note?: string | null;
    image_base64?: string | null;
    created_at?: string;
  }>;
};

function mapKycSummary(row: ApiKycSummary): AdminKycUserSummary {
  return {
    userId: row.user_id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email,
    role: row.role,
    kycStatus: row.kyc_status,
    docsPending: row.docs_pending,
    submittedAt: row.submitted_at ?? null,
  };
}

function mapKycDetail(row: ApiKycDetail): AdminKycUserDetail {
  return {
    ...mapKycSummary(row),
    avatarUrl: row.avatar_url ?? null,
    phoneVerified: row.phone_verified,
    emailVerified: row.email_verified,
    isActive: row.is_active,
    createdAt: row.created_at ?? null,
    buddyCount: row.buddy_count ?? row.buddies?.length ?? 0,
    buddies: (row.buddies ?? []).map((b) => ({
      id: b.id,
      name: b.name,
      phone: b.phone,
      relationshipLabel: b.relationship_label ?? null,
      linkedUserId: b.linked_user_id ?? null,
      isOnline: b.is_online,
      hasApp: b.has_app,
    })),
    documents: (row.documents ?? []).map((d) => ({
      id: d.id,
      docType: d.doc_type,
      status: d.status,
      mimeType: d.mime_type,
      reviewerNote: d.reviewer_note ?? null,
      imageBase64: d.image_base64 ?? null,
      createdAt: d.created_at,
    })),
  };
}

export type AdminKpis = {
  ridersOnline: number;
  openSos: number;
  verifiedRiders: number;
  avgRiderScore: number;
  tripsLive: number;
  yearlySubscribers: number;
  pendingVerifications: number;
  anomalyRate: number;
  sharePercent: number;
};

export type AnalyticsOverview = {
  trips_total: number;
  trips_completed: number;
  sos_total: number;
  avg_rating: number;
  share_percent: number;
  avg_sos_response: string;
};

export type SeriesPoint = { name: string; trips?: number; value?: number; count?: number };

export type SubRow = {
  id: string;
  userId?: string;
  name: string;
  plan: string;
  method: string;
  status: string;
  renews: string;
  amount: string;
};

export type ReportRow = {
  id: string;
  rawId: string;
  title: string;
  severity: string;
  status: string;
  rawStatus?: string;
  description?: string | null;
  createdAt?: string | null;
};

export type TrainingModule = {
  id: string;
  title: string;
  description?: string | null;
  duration_minutes: number;
  is_required?: boolean;
};

export type SafetySettingItem = {
  key: string;
  value: string;
};

type AdminMeResponse = {
  id: string;
  email: string;
  full_name: string;
  role: AdminUser['role'];
};

type AdminAuthResponse = {
  access_token: string;
  refresh_token: string;
  admin: AdminMeResponse;
};

export function toAdminUser(admin: AdminMeResponse): AdminUser {
  return {
    id: admin.id,
    name: admin.full_name || admin.email,
    email: admin.email,
    role: admin.role,
    city: 'Kampala',
  };
}

export function useAdminMe(enabled: boolean) {
  return useQuery({
    queryKey: ['admin', 'me'],
    enabled,
    staleTime: 60_000,
    retry: false,
    queryFn: async () => {
      const res = await fetchJson<AdminMeResponse>('/v1/admin/me');
      return toAdminUser(res);
    },
  });
}

export function useAdminKpis() {
  return useQuery({
    queryKey: ['kpis'],
    refetchInterval: 15_000,
    queryFn: () => fetchJson<AdminKpis>('/v1/admin/kpis'),
  });
}

export function useRiders() {
  return useQuery({
    queryKey: ['riders'],
    queryFn: () => fetchJson<Rider[]>('/v1/admin/riders'),
  });
}

export function useOnlineRiders() {
  return useQuery({
    queryKey: ['riders', 'online'],
    refetchInterval: 15_000,
    queryFn: () => fetchJson<Rider[]>('/v1/admin/riders/online'),
  });
}

export function useCreateRider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      full_name: string;
      phone: string;
      plate_number: string;
      vehicle_type?: string;
      temporary_password: string;
    }) =>
      fetchJson<Rider>('/v1/admin/riders', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['riders'] });
      void qc.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
}

export function useWarnRider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) =>
      fetchJson<{ message: string }>(`/v1/admin/riders/${id}/warn`, {
        method: 'POST',
        body: JSON.stringify(note ? { note } : {}),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['riders'] });
      void qc.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useAssignCoaching() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) =>
      fetchJson<{ message: string }>(`/v1/admin/riders/${id}/coaching`, {
        method: 'POST',
        body: JSON.stringify(note ? { note } : {}),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['riders'] });
      void qc.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useTrips() {
  return useQuery({
    queryKey: ['trips'],
    queryFn: () => fetchJson<Trip[]>('/v1/admin/trips'),
  });
}

export function useActiveTrips() {
  return useQuery({
    queryKey: ['trips', 'active'],
    refetchInterval: 15_000,
    queryFn: () => fetchJson<Trip[]>('/v1/admin/trips/active'),
  });
}

export function useSosAlerts(enabled = true) {
  return useQuery({
    queryKey: ['sos'],
    enabled,
    refetchInterval: 5_000,
    queryFn: () => fetchJson<SosAlert[]>('/v1/admin/sos'),
  });
}

export function useOpenSos(enabled = true) {
  return useQuery({
    queryKey: ['sos', 'open'],
    enabled,
    refetchInterval: 5_000,
    queryFn: () => fetchJson<SosAlert[]>('/v1/admin/sos/open'),
  });
}

export function useResolveSos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<SosAlert>(`/v1/admin/sos/${id}/resolve`, {
        method: 'POST',
        body: JSON.stringify({ note: 'Resolved from admin' }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['sos'] });
      void qc.invalidateQueries({ queryKey: ['sos', 'open'] });
      void qc.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
}

export function useEscalateSos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<SosAlert>(`/v1/admin/sos/${id}/escalate`, {
        method: 'POST',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['sos'] });
      void qc.invalidateQueries({ queryKey: ['sos', 'open'] });
      void qc.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
}

export function usePayouts() {
  return useQuery({
    queryKey: ['payouts'],
    queryFn: () => fetchJson<Payout[]>('/v1/admin/payouts'),
  });
}

export function usePayoutSummary() {
  return useQuery({
    queryKey: ['payouts', 'summary'],
    queryFn: () =>
      fetchJson<{ pending_total: number; paid_total: number; failed_count: number }>(
        '/v1/admin/payouts/summary',
      ),
  });
}

export function useRunPayouts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      fetchJson<{ message: string }>('/v1/admin/payouts/run', {
        method: 'POST',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['payouts'] });
    },
  });
}

export function useRetryPayout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<{ message: string }>(`/v1/admin/payouts/${id}/retry`, {
        method: 'POST',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['payouts'] });
    },
  });
}

export function usePendingVerifications() {
  return useQuery({
    queryKey: ['verifications', 'pending'],
    queryFn: () => fetchJson<VerificationDoc[]>('/v1/admin/verifications/pending'),
  });
}

export function useVerifyDocAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      action,
      note,
    }: {
      id: string;
      action: 'approve' | 'request-changes' | 'reject';
      note?: string;
    }) =>
      fetchJson<{ message: string }>(`/v1/admin/verifications/${id}/${action}`, {
        method: 'POST',
        body: action === 'approve' ? undefined : JSON.stringify({ note: note ?? '' }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['verifications'] });
      void qc.invalidateQueries({ queryKey: ['riders'] });
      void qc.invalidateQueries({ queryKey: ['kpis'] });
    },
  });
}

export function useKycPending() {
  return useQuery({
    queryKey: ['kyc', 'pending'],
    queryFn: async () => {
      const rows = await fetchJson<ApiKycSummary[]>('/v1/admin/kyc/pending');
      return rows.map(mapKycSummary);
    },
  });
}

export function useKycUsers() {
  return useQuery({
    queryKey: ['kyc', 'users'],
    queryFn: async () => {
      const rows = await fetchJson<ApiKycSummary[]>('/v1/admin/kyc/users');
      return rows.map(mapKycSummary);
    },
  });
}

export function useKycUserDetail(userId: string | null) {
  return useQuery({
    queryKey: ['kyc', 'user', userId],
    enabled: Boolean(userId),
    queryFn: async () => {
      const row = await fetchJson<ApiKycDetail>(`/v1/admin/kyc/users/${userId}`);
      return mapKycDetail(row);
    },
  });
}

export function useKycAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      action,
      note,
    }: {
      userId: string;
      action: 'approve' | 'request-changes' | 'reject';
      note?: string;
    }) =>
      fetchJson<{ message: string }>(`/v1/admin/kyc/users/${userId}/${action}`, {
        method: 'POST',
        body: action === 'approve' ? undefined : JSON.stringify({ note: note ?? '' }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['kyc'] });
      void qc.invalidateQueries({ queryKey: ['kpis'] });
      void qc.invalidateQueries({ queryKey: ['riders'] });
    },
  });
}

export function useSubscriptions() {
  return useQuery({
    queryKey: ['subscriptions'],
    queryFn: () => fetchJson<SubRow[]>('/v1/admin/subscriptions'),
  });
}

export function useSubscriptionSummary() {
  return useQuery({
    queryKey: ['subscriptions', 'summary'],
    queryFn: () => fetchJson<{ active: number; revenue: number }>('/v1/admin/subscriptions/summary'),
  });
}

export function useReports() {
  return useQuery({
    queryKey: ['reports'],
    queryFn: () => fetchJson<ReportRow[]>('/v1/admin/reports'),
  });
}

export function useUpdateReportStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ rawId, status }: { rawId: string; status: 'open' | 'in_review' | 'closed' }) =>
      fetchJson<{ message: string }>(`/v1/admin/reports/${rawId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useAnalyticsOverview(enabled = true) {
  return useQuery({
    queryKey: ['analytics', 'overview'],
    enabled,
    queryFn: () => fetchJson<AnalyticsOverview>('/v1/admin/analytics/overview'),
  });
}

export function useAnalyticsTripsSeries(enabled = true) {
  return useQuery({
    queryKey: ['analytics', 'trips-series'],
    enabled,
    queryFn: async () => {
      const data = await fetchJson<{ points: SeriesPoint[] }>('/v1/admin/analytics/trips-series');
      return data.points;
    },
  });
}

export function useAnalyticsRatings(enabled = true) {
  return useQuery({
    queryKey: ['analytics', 'ratings'],
    enabled,
    queryFn: async () => {
      const data = await fetchJson<{ mix: SeriesPoint[]; avg: number; count: number }>(
        '/v1/admin/analytics/ratings',
      );
      return data;
    },
  });
}

export function useAnalyticsSosByHour(enabled = true) {
  return useQuery({
    queryKey: ['analytics', 'sos-by-hour'],
    enabled,
    queryFn: async () => {
      const data = await fetchJson<{ points: SeriesPoint[] }>('/v1/admin/analytics/sos-by-hour');
      return data.points;
    },
  });
}

export function useAnalyticsBusiest(enabled = true) {
  return useQuery({
    queryKey: ['analytics', 'busiest'],
    enabled,
    queryFn: async () => {
      const data = await fetchJson<{ areas: SeriesPoint[] }>('/v1/admin/analytics/busiest');
      return data.areas;
    },
  });
}

export function useAdminLogin() {
  return useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      fetchJson<{ message: string; expires_in_seconds: number }>('/v1/admin/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: async (payload: { email: string; code: string }) => {
      const res = await fetchJson<AdminAuthResponse>('/v1/admin/auth/otp/verify', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return {
        user: toAdminUser(res.admin),
        accessToken: res.access_token,
        refreshToken: res.refresh_token,
      };
    },
  });
}

export function useTrainingModules() {
  return useQuery({
    queryKey: ['training', 'modules'],
    queryFn: () => fetchJson<TrainingModule[]>('/v1/admin/training/modules'),
  });
}

export function useTrainingRenewals() {
  return useQuery({
    queryKey: ['training', 'renewals'],
    queryFn: () => fetchJson<TrainingRenewal[]>('/v1/admin/training/renewals'),
  });
}

export function useCreateTrainingModule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      title: string;
      description?: string;
      duration_minutes: number;
      is_required: boolean;
    }) =>
      fetchJson<{ id: string }>('/v1/admin/training/modules', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['training'] });
    },
  });
}

export function useSendTrainingReminders() {
  return useMutation({
    mutationFn: () =>
      fetchJson<{ message: string }>('/v1/admin/training/reminders', {
        method: 'POST',
      }),
  });
}

export function useScoreWeights(enabled = true) {
  return useQuery({
    queryKey: ['settings', 'score-weights'],
    enabled,
    queryFn: () => fetchJson<ScoreWeights>('/v1/admin/settings/score-weights'),
  });
}

export function useSaveScoreWeights() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ScoreWeights) =>
      fetchJson<{ message: string }>('/v1/admin/settings/score-weights', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['settings', 'score-weights'] });
    },
  });
}

export function useSafetySettings() {
  return useQuery({
    queryKey: ['settings', 'safety'],
    queryFn: () => fetchJson<SafetySettingItem[]>('/v1/admin/settings/safety'),
  });
}

export function useSaveSafetySetting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: SafetySettingItem) =>
      fetchJson<{ message: string }>('/v1/admin/settings/safety', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['settings', 'safety'] });
    },
  });
}

export function useEscalationContacts() {
  return useQuery({
    queryKey: ['settings', 'escalation'],
    queryFn: () => fetchJson<EscalationContact[]>('/v1/admin/settings/escalation'),
  });
}

export function useCreateEscalationContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; phone: string; org?: string; priority?: number }) =>
      fetchJson<{ id: string }>('/v1/admin/settings/escalation', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['settings', 'escalation'] });
    },
  });
}

export function useDeleteEscalationContact() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) =>
      fetchJson<{ message: string }>(`/v1/admin/settings/escalation/${contactId}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['settings', 'escalation'] });
    },
  });
}

export function useAdminTeam() {
  return useQuery({
    queryKey: ['settings', 'admins'],
    queryFn: () => fetchJson<AdminTeamMember[]>('/v1/admin/settings/admins'),
  });
}

export function useInviteAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      email: string;
      full_name: string;
      role: AdminRole;
      temporary_password: string;
    }) =>
      fetchJson<{ id: string }>('/v1/admin/settings/admins/invite', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['settings', 'admins'] });
    },
  });
}
