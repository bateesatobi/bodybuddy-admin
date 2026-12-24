import { Avatar } from '@/components/Avatar';
import { canAccessRoute, ROUTE_ACCESS, type RouteKey } from '@/lib/roles';
import { cn } from '@/lib/utils';
import { roleLabel, signOutAdmin, useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import type { AdminRole } from '@boda/types';
import {
  AlertTriangle,
  Award,
  BadgeCheck,
  BarChart3,
  ChevronsLeft,
  ChevronsRight,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Map,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';

type NavItem = {
  key: keyof typeof ROUTE_ACCESS;
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
};

export const ADMIN_NAV_GROUPS: { title: string; items: NavItem[] }[] = [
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
    title: 'Members & Fleet',
    items: [
      { key: 'riders', label: 'Members', to: '/riders', icon: Users },
      { key: 'rider-verification', label: 'Verification', to: '/rider-verification', icon: ShieldCheck },
      { key: 'kyc', label: 'KYC', to: '/kyc', icon: BadgeCheck },
      { key: 'rider-performance', label: 'Performance', to: '/rider-performance', icon: Award },
      { key: 'training', label: 'Training', to: '/training', icon: GraduationCap },
    ],
  },
  {
    title: 'Finance',
    items: [
      { key: 'payouts', label: 'Payouts', to: '/payouts', icon: Wallet },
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
  const role = user?.role ?? 'support';
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const mobileOpen = useUiStore((s) => s.mobileSidebarOpen);
  const setMobileOpen = useUiStore((s) => s.setMobileSidebarOpen);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, setMobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, setMobileOpen]);

  const onSignOut = async () => {
    await signOutAdmin();
    navigate('/login', { replace: true });
  };

  const renderContent = (isMobileDrawer: boolean) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;
    return (
      <>
        <div
          className={cn(
            'flex items-center border-b border-ink-mid py-4',
            isCollapsed ? 'flex-col gap-3 px-2' : 'gap-2 px-4',
          )}
        >
          <div className={cn('flex min-w-0 items-center gap-2.5', isCollapsed && 'justify-center')}>
            <img
              src="/logo.png"
              alt="BodyBuddy"
              className="h-9 w-9 shrink-0 rounded-lg object-contain shadow-sm"
            />
            {!isCollapsed ? (
              <div className="min-w-0">
                <p className="truncate text-base font-bold leading-tight">BodyBuddy</p>
                <p className="truncate text-xs text-white/75">Ops</p>
              </div>
            ) : null}
          </div>
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="ml-auto inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-white/75 transition-colors hover:bg-ink-mid hover:text-white"
              aria-label="Close navigation menu"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleSidebar}
              className={cn(
                'inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-white/75 transition-colors hover:bg-ink-mid hover:text-white',
                isCollapsed ? '' : 'ml-auto',
              )}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronsRight className="h-5 w-5" />
              ) : (
                <ChevronsLeft className="h-5 w-5" />
              )}
            </button>
          )}
        </div>

        <nav
          aria-label="Admin navigation"
          className={cn('flex-1 overflow-y-auto py-4', isCollapsed ? 'px-2' : 'px-3')}
        >
          {ADMIN_NAV_GROUPS.map((group) => {
            const visible = group.items.filter((item) => canSee(role, item.key));
            if (visible.length === 0) return null;
            return (
              <div key={group.title} className="mb-5">
                {!isCollapsed ? (
                  <p className="mb-2 px-2 text-[10px] font-bold tracking-widest text-white/70">
                    {group.title.toUpperCase()}
                  </p>
                ) : (
                  <div className="mx-auto mb-2 h-px w-6 bg-white/20" aria-hidden />
                )}
                <ul className="space-y-1">
                  {visible.map((item) => (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        title={item.label}
                        aria-label={item.label}
                        onClick={isMobileDrawer ? () => setMobileOpen(false) : undefined}
                        className={({ isActive }) =>
                          cn(
                            'flex min-h-touch items-center rounded-md text-sm font-medium text-white/80 transition-colors hover:bg-ink-mid hover:text-white',
                            isCollapsed ? 'justify-center px-0' : 'gap-3 px-3',
                            isActive && 'bg-white font-semibold text-primary hover:bg-white hover:text-primary',
                          )
                        }
                      >
                        <item.icon className="h-4 w-4 shrink-0" aria-hidden />
                        {!isCollapsed ? <span className="truncate">{item.label}</span> : null}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className={cn('space-y-2 border-t border-ink-mid', isCollapsed ? 'p-2' : 'p-4')}>
          <div
            className={cn(
              'flex items-center rounded-lg bg-ink-mid/60',
              isCollapsed ? 'justify-center p-2' : 'gap-3 p-3',
            )}
            title={
              isCollapsed
                ? `${user?.name ?? 'Admin'} · ${user ? roleLabel(user.role) : 'Admin'} · ${user?.city ?? 'Kampala'}`
                : undefined
            }
          >
            <Avatar name={user?.name ?? 'Admin'} size="md" />
            {!isCollapsed ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user?.name ?? 'Admin'}</p>
                <p className="truncate text-xs text-white/70">
                  {user ? roleLabel(user.role) : 'Admin'} · {user?.city ?? 'Kampala'}
                </p>
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => void onSignOut()}
            title="Sign out"
            aria-label="Sign out"
            className={cn(
              'flex min-h-touch w-full items-center rounded-md text-sm font-semibold text-white/80 transition-colors hover:bg-ink-mid hover:text-white',
              isCollapsed ? 'justify-center px-0' : 'gap-3 px-3',
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden />
            {!isCollapsed ? <span>Sign out</span> : null}
          </button>
        </div>
      </>
    );
  };

  return (
    <>
      <aside
        className={cn(
          'sidebar-gradient sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden border-r border-ink-mid text-white transition-[width] duration-normal ease-brand lg:flex',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-ink/50 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside className="sidebar-gradient relative z-10 flex h-full w-64 max-w-[80vw] flex-col overflow-hidden border-r border-ink-mid text-white shadow-raised">
            {renderContent(true)}
          </aside>
        </div>
      ) : null}
    </>
  );
}
