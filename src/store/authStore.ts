import { fetchJson, setAuthHandlers, setTokenGetter } from '@/api/client';
import { queryClient } from '@/lib/queryClient';
import { canAccessRoute, ROUTE_ACCESS, type RouteKey } from '@/lib/roles';
import type { AdminRole, AdminUser } from '@boda/types';
import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

export type AuthStep = 'credentials' | 'otp' | 'authenticated';

const AUTH_STORAGE_KEY = 'bodybuddy-admin-auth';

const adaptiveAuthStorage: StateStorage = {
  getItem: (name) => {
    try {
      const fromLocal = window.localStorage.getItem(name);
      if (fromLocal !== null) return fromLocal;
      return window.sessionStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      let remember = false;
      try {
        const parsed = JSON.parse(value) as { state?: { rememberDevice?: boolean } };
        remember = Boolean(parsed?.state?.rememberDevice);
      } catch {
        remember = false;
      }
      if (remember) {
        window.localStorage.setItem(name, value);
        window.sessionStorage.removeItem(name);
      } else {
        window.sessionStorage.setItem(name, value);
        window.localStorage.removeItem(name);
      }
    } catch {
      /* ignore storage quota errors */
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
      window.sessionStorage.removeItem(name);
    } catch {
      /* ignore */
    }
  },
};

interface AuthState {
  step: AuthStep;
  pendingEmail: string;
  rememberDevice: boolean;
  user: AdminUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setRememberDevice: (remember: boolean) => void;
  loginStarted: (email: string) => void;
  otpVerified: (user: AdminUser, tokens: { accessToken: string; refreshToken: string }) => void;
  setTokens: (tokens: { accessToken: string; refreshToken: string }) => void;
  setUser: (user: AdminUser) => void;
  logout: () => void;
  canAccess: (routeKey: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      step: 'credentials',
      pendingEmail: '',
      rememberDevice: false,
      user: null,
      accessToken: null,
      refreshToken: null,
      setRememberDevice: (rememberDevice) => set({ rememberDevice }),
      loginStarted: (email) => set({ step: 'otp', pendingEmail: email }),
      otpVerified: (user, tokens) =>
        set({
          step: 'authenticated',
          user,
          pendingEmail: '',
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        }),
      setTokens: (tokens) =>
        set({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        }),
      setUser: (user) => set({ user }),
      logout: () =>
        set({
          step: 'credentials',
          user: null,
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
      name: AUTH_STORAGE_KEY,
      storage: createJSONStorage(() => adaptiveAuthStorage),
      partialize: (s) => ({
        user: s.user,
        step: s.user && s.accessToken ? 'authenticated' : 'credentials',
        rememberDevice: s.rememberDevice,
        accessToken: s.accessToken,
        refreshToken: s.refreshToken,
      }),
    },
  ),
);

setTokenGetter(() => useAuthStore.getState().accessToken);

setAuthHandlers({
  getRefreshToken: () => useAuthStore.getState().refreshToken,
  onTokensRefreshed: (tokens) => {
    useAuthStore.getState().setTokens(tokens);
  },
  onAuthFailed: () => {
    useAuthStore.getState().logout();
    queryClient.clear();
    if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  },
});

export async function signOutAdmin(): Promise<void> {
  const { refreshToken, accessToken, logout } = useAuthStore.getState();
  if (accessToken) {
    try {
      await fetchJson<{ message: string }>('/v1/admin/auth/logout', {
        method: 'POST',
        body: JSON.stringify(refreshToken ? { refresh_token: refreshToken } : {}),
      });
    } catch {
      /* best-effort server revocation */
    }
  }
  logout();
  queryClient.clear();
}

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
