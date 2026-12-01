import { setTokenGetter } from '@/api/client';
import { canAccessRoute, ROUTE_ACCESS, type RouteKey } from '@/lib/roles';
import type { AdminRole, AdminUser } from '@boda/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type AuthStep = 'credentials' | 'otp' | 'authenticated';

interface AuthState {
  step: AuthStep;
  pendingEmail: string;
  user: AdminUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  loginStarted: (email: string) => void;
  otpVerified: (user: AdminUser, tokens: { accessToken: string; refreshToken: string }) => void;
  logout: () => void;
  demoLoginAs: (user: AdminUser) => void;
  canAccess: (routeKey: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      step: 'credentials',
      pendingEmail: '',
      user: null,
      accessToken: null,
      refreshToken: null,
      loginStarted: (email) => set({ step: 'otp', pendingEmail: email }),
      otpVerified: (user, tokens) =>
        set({
          step: 'authenticated',
          user,
          pendingEmail: '',
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        }),
      logout: () =>
        set({
          step: 'credentials',
          user: null,
          pendingEmail: '',
          accessToken: null,
          refreshToken: null,
        }),
      demoLoginAs: (user) =>
        set({
          step: 'authenticated',
          user,
          pendingEmail: '',
          accessToken: null,
          refreshToken: null,
        }),
      canAccess: (routeKey) => {
        const role = get().user?.role;
        if (!role) return false;
        if (!(routeKey in ROUTE_ACCESS)) return false;
        return canAccessRoute(role, routeKey as RouteKey);
      },
    }),
    {
      name: 'bodybuddy-admin-auth',
      partialize: (s) => ({
        user: s.user,
        step: s.user ? 'authenticated' : 'credentials',
        accessToken: s.accessToken,
        refreshToken: s.refreshToken,
      }),
    },
  ),
);

setTokenGetter(() => useAuthStore.getState().accessToken);

export function roleLabel(role: AdminRole): string {
  switch (role) {
    case 'super_admin':
      return 'Super admin';
    case 'safety_agent':
      return 'Safety agent';
    case 'support':
      return 'Support';
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}
