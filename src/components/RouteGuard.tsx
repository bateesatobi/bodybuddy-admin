import { useAuthStore } from '@/store/authStore';
import type { RouteKey } from '@/lib/roles';
import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';

export function RequireAuth({ children }: { children: ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function RequireRoute({ routeKey, children }: { routeKey: RouteKey; children: ReactNode }) {
  const canAccess = useAuthStore((s) => s.canAccess(routeKey));
  if (!canAccess) return <Navigate to="/" replace />;
  return children;
}