import { useAdminMe } from '@/api/hooks';
import type { RouteKey } from '@/lib/roles';
import { useAuthStore } from '@/store/authStore';
import { useEffect, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

export function RequireAuth({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setUser = useAuthStore((s) => s.setUser);
  const authenticated = Boolean(user && accessToken);

  const me = useAdminMe(authenticated);

  useEffect(() => {
    if (me.data) {
      const current = useAuthStore.getState().user;
      if (
        !current ||
        current.id !== me.data.id ||
        current.name !== me.data.name ||
        current.role !== me.data.role ||
        current.email !== me.data.email
      ) {
        setUser(me.data);
      }
    }
  }, [me.data, setUser]);

  if (!authenticated) return <Navigate to="/login" replace />;
  return children;
}

export function RequireRoute({ routeKey, children }: { routeKey: RouteKey; children: ReactNode }) {
  const canAccess = useAuthStore((s) => s.canAccess(routeKey));
  if (!canAccess) return <Navigate to="/" replace />;
  return children;
}
