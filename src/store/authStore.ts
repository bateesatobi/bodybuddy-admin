import type { AdminRole, AdminUser } from '@boda/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { canAccessRoute, ROUTE_ACCESS, type RouteKey } from '@/lib/roles';

export type AuthStep = 'credentials' | 'otp' | 'authenticated';

interface AuthState {
  step: AuthStep;
  pendingEmail: string;
  user: AdminUser | null;
  loginStarted: (email: string) => void;
  otpVerified: (user: AdminUser) => void;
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
      loginStarted: (email) => set({ step: 'otp', pendingEmail: email }),
      otpVerified: (user) => set({ step: 'authenticated', user, pendingEmail: '' }),
      logout: () => set({ step: 'credentials', user: null, pendingEmail: '' }),
      demoLoginAs: (user) => set({ step: 'authenticated', user, pendingEmail: '' }),
      canAccess: (routeKey) => {
        const role = get().user?.role;
        if (!role) return false;
        if (!(routeKey in ROUTE_ACCESS)) return false;
        return canAccessRoute(role, routeKey as RouteKey);
      },
    }),
    {
      name: 'bodybuddy-admin-auth',
      partialize: (s) => ({ user: s.user, step: s.user ? 'authenticated' : 'credentials' }),
    },
  ),
);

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