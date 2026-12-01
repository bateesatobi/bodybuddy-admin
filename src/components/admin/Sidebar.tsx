import { Avatar } from '@/components/Avatar';
import { cn } from '@/lib/utils';
import { canAccessRoute, ROUTE_ACCESS, type RouteKey } from '@/lib/roles';
import { roleLabel, useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import type { AdminRole } from '@boda/types';
import {
  AlertTriangle,
  BarChart3,
  BadgeCheck,
  ChevronsLeft,
  ChevronsRight,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Map,
  Settings,
  Users,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';

type NavItem = {
  key: keyof typeof ROUTE_ACCESS;
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
};

const groups: { title: string; items: NavItem[] }[] = [
  {
    title: 'Overview',
    items: [{ key: 'dashboard', label: 'Dashboard', to: '/', icon: LayoutDashboard }],
  },
  {
    title: 'Live safety',
    items: [
      { key: 'sos', label: 'Panic alerts', to: '/sos', icon: AlertTriangle },
      { key: 'live-trips', label: 'Shared trips', to: '/live-trips', icon: Map },
    ],
  },
  {
    title: 'Members',
    items: [
      { key: 'riders', label: 'Members', to: '/riders', icon: Users },
      { key: 'kyc', label: 'KYC', to: '/kyc', icon: BadgeCheck },
      { key: 'subscriptions', label: 'Subscriptions', to: '/subscriptions', icon: CreditCard },
    ],
  },
  {
    title: 'Insights',
    items: [
      { key: 'reports', label: 'Reports', to: '/reports', icon: FileText },
      { key: 'analytics', label: 'Analytics', to: '/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'System',
    items: [{ key: 'settings', label: 'Settings', to: '/settings', icon: Settings }],
  },
];

function canSee(role: AdminRole, key: RouteKey) {
  return canAccessRoute(role, key);
}

export function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const role = user?.role ?? 'support';
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const navigate = useNavigate();

  const onSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className={cn(
        'sidebar-gradient sticky top-0 flex h-screen shrink-0 flex-col overflow-hidden border-r border-ink-mid text-white transition-[width] duration-normal ease-brand',
        collapsed ? 'w-[72px]' : 'w-64',
      )}
    >
      <div
        className={cn(
          'flex items-center border-b border-ink-mid py-4',
          collapsed ? 'flex-col gap-3 px-2' : 'gap-2 px-4',
        )}
      >
        <div className={cn('flex min-w-0 items-center gap-2', collapsed && 'justify-center')}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary font-bold text-onPrimary">
            BB
          </span>
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-base font-bold leading-tight">BodyBuddy</p>
              <p className="truncate text-xs text-white/60">Ops</p>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={toggleSidebar}
          className={cn(
            'inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-white/70 transition-colors hover:bg-ink-mid hover:text-white',
            collapsed ? '' : 'ml-auto',
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronsRight className="h-5 w-5" /> : <ChevronsLeft className="h-5 w-5" />}
        </button>
      </div>

      <nav className={cn('flex-1 overflow-y-auto py-4', collapsed ? 'px-2' : 'px-3')}>
        {groups.map((group) => {
          const visible = group.items.filter((item) => canSee(role, item.key));
          if (visible.length === 0) return null;
          return (
            <div key={group.title} className="mb-5">
              {!collapsed ? (
                <p className="mb-2 px-2 text-[10px] font-bold tracking-widest text-white/45">
                  {group.title.toUpperCase()}
                </p>
              ) : (
                <div className="mb-2 mx-auto h-px w-6 bg-white/15" aria-hidden />
              )}
              <ul className="space-y-1">
                {visible.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      title={item.label}
                      aria-label={item.label}
                      className={({ isActive }) =>
                        cn(
                          'flex min-h-touch items-center rounded-md text-sm font-medium text-white/80 transition-colors hover:bg-ink-mid hover:text-white',
                          collapsed ? 'justify-center px-0' : 'gap-3 px-3',
                          isActive && 'bg-ink-mid text-primary',
                        )
                      }
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className={cn('space-y-2 border-t border-ink-mid', collapsed ? 'p-2' : 'p-4')}>
        <div
          className={cn(
            'flex items-center rounded-lg bg-ink-mid/60',
            collapsed ? 'justify-center p-2' : 'gap-3 p-3',
          )}
          title={
            collapsed
              ? `${user?.name ?? 'Admin One'} · ${user ? roleLabel(user.role) : 'Super admin'} · ${user?.city ?? 'Kampala'}`
              : undefined
          }
        >
          <Avatar name={user?.name ?? 'Admin One'} size="md" />
          {!collapsed ? (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user?.name ?? 'Admin One'}</p>
              <p className="truncate text-xs text-white/60">
                {user ? roleLabel(user.role) : 'Super admin'} · {user?.city ?? 'Kampala'}
              </p>
            </div>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onSignOut}
          title="Sign out"
          aria-label="Sign out"
          className={cn(
            'flex min-h-touch w-full items-center rounded-md text-sm font-semibold text-white/75 transition-colors hover:bg-ink-mid hover:text-white',
            collapsed ? 'justify-center px-0' : 'gap-3 px-3',
          )}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed ? <span>Sign out</span> : null}
        </button>
      </div>
    </aside>
  );
}
