import { fetchJson } from '@/api/client';
import type {
  AdminKycUserDetail,
  AdminKycUserSummary,
  AdminUser,
  Payout,
  Rider,
  SosAlert,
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
  name: string;
  plan: string;
  method: 'card' | 'mtn' | 'airtel';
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
};

type AdminAuthResponse = {
  access_token: string;
  refresh_token: string;
  admin: { id: string; email: string; full_name: string; role: AdminUser['role'] };
};

function toAdminUser(admin: AdminAuthResponse['admin']): AdminUser {
  return {
    id: admin.id,
    name: admin.full_name || admin.email,
    email: admin.email,
    role: admin.role,
    city: 'Kampala',
  };
}

export function useAdminKpis() {
  return useQuery({
    queryKey: ['kpis'],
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
    queryFn: () => fetchJson<Rider[]>('/v1/admin/riders/online'),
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
    queryFn: () => fetchJson<Trip[]>('/v1/admin/trips/active'),
  });
}

export function useSosAlerts() {
  return useQuery({
    queryKey: ['sos'],
    queryFn: () => fetchJson<SosAlert[]>('/v1/admin/sos'),
  });
}

export function useOpenSos() {
  return useQuery({
    queryKey: ['sos', 'open'],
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

export function usePendingVerifications() {
  return useQuery({
    queryKey: ['verifications', 'pending'],
    queryFn: () => fetchJson<VerificationDoc[]>('/v1/admin/verifications/pending'),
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

export function useAnalyticsOverview() {
  return useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: () => fetchJson<AnalyticsOverview>('/v1/admin/analytics/overview'),
  });
}

export function useAnalyticsTripsSeries() {
  return useQuery({
    queryKey: ['analytics', 'trips-series'],
    queryFn: async () => {
      const data = await fetchJson<{ points: SeriesPoint[] }>('/v1/admin/analytics/trips-series');
      return data.points;
    },
  });
}

export function useAnalyticsRatings() {
  return useQuery({
    queryKey: ['analytics', 'ratings'],
    queryFn: async () => {
      const data = await fetchJson<{ mix: SeriesPoint[]; avg: number; count: number }>(
        '/v1/admin/analytics/ratings',
      );
      return data;
    },
  });
}

export function useAnalyticsSosByHour() {
  return useQuery({
    queryKey: ['analytics', 'sos-by-hour'],
    queryFn: async () => {
      const data = await fetchJson<{ points: SeriesPoint[] }>('/v1/admin/analytics/sos-by-hour');
      return data.points;
    },
  });
}

export function useAnalyticsBusiest() {
  return useQuery({
    queryKey: ['analytics', 'busiest'],
    queryFn: async () => {
      const data = await fetchJson<{ areas: SeriesPoint[] }>('/v1/admin/analytics/busiest');
      return data.areas;
    },
  });
}

export function useAdminLogin() {
  return useMutation({
    mutationFn: (payload: { email: string; password: string }) =>
      fetchJson<{ message: string; otp: string }>('/v1/admin/auth/login', {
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
        message: undefined as string | undefined,
      };
    },
  });
}

export function useTrainingModules() {
  return useQuery({
    queryKey: ['training', 'modules'],
    queryFn: () =>
      fetchJson<Array<{ id: string; title: string; description?: string; duration_minutes: number }>>(
        '/v1/admin/training/modules',
      ),
  });
}
