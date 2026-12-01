import type { AdminRole } from '@boda/types';

export const ROUTE_ACCESS = {
  dashboard: ['super_admin', 'safety_agent', 'support'],
  sos: ['super_admin', 'safety_agent'],
  'live-trips': ['super_admin', 'safety_agent', 'support'],
  riders: ['super_admin', 'safety_agent', 'support'],
  'rider-verification': ['super_admin', 'support'],
  kyc: ['super_admin', 'safety_agent', 'support'],
  'rider-performance': ['super_admin', 'safety_agent', 'support'],
  training: ['super_admin', 'safety_agent'],
  payouts: ['super_admin', 'support'],
  subscriptions: ['super_admin', 'support'],
  reports: ['super_admin', 'safety_agent'],
  analytics: ['super_admin'],
  settings: ['super_admin'],
  gallery: ['super_admin', 'safety_agent', 'support'],
} as const satisfies Record<string, AdminRole[]>;

export type RouteKey = keyof typeof ROUTE_ACCESS;

export function canAccessRoute(role: AdminRole, routeKey: RouteKey): boolean {
  const allowed = ROUTE_ACCESS[routeKey] as readonly AdminRole[];
  return allowed.includes(role);
}