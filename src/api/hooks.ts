import type { AdminUser, Payout, Rider, SosAlert, Trip, VerificationDoc } from '@boda/types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export function useAdminKpis() {
  return useQuery({
    queryKey: ['kpis'],
    queryFn: () => fetchJson<Awaited<ReturnType<typeof import('@boda/mock').adminRepo.getKpis>>>('/api/admin/kpis'),
  });
}

export function useRiders() {
  return useQuery({
    queryKey: ['riders'],
    queryFn: () => fetchJson<Rider[]>('/api/riders'),
  });
}

export function useOnlineRiders() {
  return useQuery({
    queryKey: ['riders', 'online'],
    queryFn: () => fetchJson<Rider[]>('/api/riders/online'),
  });
}

export function useTrips() {
  return useQuery({
    queryKey: ['trips'],
    queryFn: () => fetchJson<Trip[]>('/api/trips'),
  });
}

export function useActiveTrips() {
  return useQuery({
    queryKey: ['trips', 'active'],
    queryFn: () => fetchJson<Trip[]>('/api/trips/active'),
  });
}

export function useSosAlerts() {
  return useQuery({
    queryKey: ['sos'],
    queryFn: () => fetchJson<SosAlert[]>('/api/sos'),
  });
}

export function useOpenSos() {
  return useQuery({
    queryKey: ['sos', 'open'],
    queryFn: () => fetchJson<SosAlert[]>('/api/sos/open'),
  });
}

export function useResolveSos() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson<SosAlert>(`/api/sos/${id}/resolve`, { method: 'POST' }),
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
    queryFn: () => fetchJson<Payout[]>('/api/payouts'),
  });
}

export function usePendingVerifications() {
  return useQuery({
    queryKey: ['verifications', 'pending'],
    queryFn: () => fetchJson<VerificationDoc[]>('/api/verifications/pending'),
  });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: (payload: { email: string; code: string }) =>
      fetchJson<AdminUser>('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
  });
}