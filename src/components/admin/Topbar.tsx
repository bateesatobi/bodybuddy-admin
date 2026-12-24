import { useActiveTrips, useAdminKpis, useKycPending, useRiders } from '@/api/hooks';
import { Avatar } from '@/components/Avatar';
import { Chip } from '@/components/Chip';
import { Input } from '@/components/Input';
import { ADMIN_NAV_GROUPS } from '@/components/admin/Sidebar';
import { canAccessRoute } from '@/lib/roles';
import { roleLabel, signOutAdmin, useAuthStore } from '@/store/authStore';
import { useUiStore } from '@/store/uiStore';
import {
  AlertTriangle,
  BadgeCheck,
  Bell,
  LogOut,
  Menu,
  Radio,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

type SearchMatch = {
  id: string;
  label: string;
  meta: string;
  to: string;
};

export function Topbar() {
  const user = useAuthStore((s) => s.user);
  const role = user?.role ?? 'support';
  const toggleMobileSidebar = useUiStore((s) => s.toggleMobileSidebar);
  const navigate = useNavigate();

  const kpis = useAdminKpis();
  const kycPending = useKycPending();
  const riders = useRiders();
  const activeTrips = useActiveTrips();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (searchRef.current && target && !searchRef.current.contains(target)) {
        setSearchOpen(false);
      }
      if (notifRef.current && target && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const openSosCount = kpis.data?.openSos ?? 0;
  const pendingVerificationsCount = kpis.data?.pendingVerifications ?? 0;
  const pendingKycCount = kycPending.data?.length ?? 0;
  const totalAlerts = openSosCount + pendingVerificationsCount + pendingKycCount;

  const searchResults = useMemo<SearchMatch[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const results: SearchMatch[] = [];

    for (const group of ADMIN_NAV_GROUPS) {
      for (const item of group.items) {
        if (!canAccessRoute(role, item.key)) continue;
        if (item.label.toLowerCase().includes(q) || group.title.toLowerCase().includes(q)) {
          results.push({
            id: `nav-${item.key}`,
            label: item.label,
            meta: `Page · ${group.title}`,
            to: item.to,
          });
        }
      }
    }

    if (canAccessRoute(role, 'riders')) {
      for (const r of riders.data ?? []) {
        if (
          r.name.toLowerCase().includes(q) ||
          r.plate.toLowerCase().includes(q) ||
          r.phone.toLowerCase().includes(q)
        ) {
          results.push({
            id: `rider-${r.id}`,
            label: r.name,
            meta: `Member · ${r.plate}`,
            to: `/riders?q=${encodeURIComponent(r.name)}`,
          });
        }
        if (results.length >= 8) break;
      }
    }

    if (canAccessRoute(role, 'live-trips') && results.length < 8) {
      for (const t of activeTrips.data ?? []) {
        if (
          t.id.toLowerCase().includes(q) ||
          t.pickupName.toLowerCase().includes(q) ||
          t.dropoffName.toLowerCase().includes(q) ||
          (t.sharerName ?? '').toLowerCase().includes(q) ||
          (t.riderName ?? '').toLowerCase().includes(q)
        ) {
          results.push({
            id: `trip-${t.id}`,
            label: `${t.pickupName} → ${t.dropoffName}`,
            meta: `Trip #${t.id.slice(0, 8).toUpperCase()}`,
            to: `/live-trips?q=${encodeURIComponent(t.id.slice(0, 8))}`,
          });
        }
        if (results.length >= 8) break;
      }
    }

    return results.slice(0, 8);
  }, [query, role, riders.data, activeTrips.data]);

  const onSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const first = searchResults[0];
    if (first) {
      navigate(first.to);
      setSearchOpen(false);
      setQuery('');
      return;
    }
    const trimmed = query.trim();
    if (trimmed && canAccessRoute(role, 'riders')) {
      navigate(`/riders?q=${encodeURIComponent(trimmed)}`);
      setSearchOpen(false);
    }
  };

  const onSignOut = async () => {
    await signOutAdmin();
    navigate('/login', { replace: true });
  };

  return (
    <header className="z-20 shrink-0 border-b border-border bg-paperAdmin/90 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={toggleMobileSidebar}
            className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-md border border-border bg-surface-elevated text-ink lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <img
            src="/logo.png"
            alt="BodyBuddy"
            className="h-8 w-8 shrink-0 rounded-lg object-contain shadow-sm lg:hidden"
          />

          <div ref={searchRef} className="relative w-full min-w-[160px] flex-1 sm:max-w-md">
            <form onSubmit={onSearchSubmit}>
              <Input
                aria-label="Search riders, trips, plates, or pages"
                placeholder="Search riders, trips, plates, pages…"
                value={query}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSearchOpen(true);
                }}
                leftSlot={<Search className="h-4 w-4" />}
              />
            </form>
            {searchOpen && query.trim().length > 0 ? (
              <div
                role="listbox"
                aria-label="Search results"
                className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-lg border border-border bg-surface-elevated shadow-raised"
              >
                {searchResults.length === 0 ? (
                  <p className="px-4 py-3 text-sm text-text-muted">No matching pages, riders, or trips.</p>
                ) : (
                  <ul className="max-h-72 divide-y divide-border overflow-y-auto">
                    {searchResults.map((match) => (
                      <li key={match.id}>
                        <button
                          type="button"
                          onClick={() => {
                            navigate(match.to);
                            setSearchOpen(false);
                            setQuery('');
                          }}
                          className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm hover:bg-paper"
                        >
                          <span className="truncate font-medium text-ink">{match.label}</span>
                          <span className="shrink-0 text-xs text-text-muted">{match.meta}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <Chip tone="live" dot className="hidden min-h-touch sm:inline-flex">
            <Radio className="h-3.5 w-3.5" aria-hidden />
            Live
          </Chip>

          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-expanded={notifOpen}
              aria-haspopup="dialog"
              aria-label={`Notifications (${totalAlerts} pending)`}
              className="relative inline-flex min-h-touch min-w-touch items-center justify-center rounded-md border border-border bg-surface-elevated text-ink hover:border-ink/30"
            >
              <Bell className="h-5 w-5" />
              {totalAlerts > 0 ? (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                  {totalAlerts > 99 ? '99+' : totalAlerts}
                </span>
              ) : null}
            </button>

            {notifOpen ? (
              <div
                role="dialog"
                aria-label="Live operational notifications"
                className="absolute right-0 top-full z-30 mt-2 w-72 rounded-lg border border-border bg-surface-elevated p-3 shadow-raised"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
                  Action queue
                </p>
                <ul className="space-y-1.5 text-sm">
                  {canAccessRoute(role, 'sos') ? (
                    <li>
                      <Link
                        to="/sos"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-between rounded-md px-2.5 py-2 hover:bg-paper"
                      >
                        <span className="flex items-center gap-2 font-medium text-ink">
                          <AlertTriangle className="h-4 w-4 text-danger" aria-hidden />
                          Open panic alerts
                        </span>
                        <Chip tone={openSosCount > 0 ? 'danger' : 'neutral'}>{openSosCount}</Chip>
                      </Link>
                    </li>
                  ) : null}
                  {canAccessRoute(role, 'kyc') ? (
                    <li>
                      <Link
                        to="/kyc"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-between rounded-md px-2.5 py-2 hover:bg-paper"
                      >
                        <span className="flex items-center gap-2 font-medium text-ink">
                          <BadgeCheck className="h-4 w-4 text-warning" aria-hidden />
                          Pending KYC reviews
                        </span>
                        <Chip tone={pendingKycCount > 0 ? 'warning' : 'neutral'}>
                          {pendingKycCount}
                        </Chip>
                      </Link>
                    </li>
                  ) : null}
                  {canAccessRoute(role, 'rider-verification') ? (
                    <li>
                      <Link
                        to="/rider-verification"
                        onClick={() => setNotifOpen(false)}
                        className="flex items-center justify-between rounded-md px-2.5 py-2 hover:bg-paper"
                      >
                        <span className="flex items-center gap-2 font-medium text-ink">
                          <ShieldCheck className="h-4 w-4 text-map-route" aria-hidden />
                          Rider docs pending
                        </span>
                        <Chip tone={pendingVerificationsCount > 0 ? 'warning' : 'neutral'}>
                          {pendingVerificationsCount}
                        </Chip>
                      </Link>
                    </li>
                  ) : null}
                </ul>
                {totalAlerts === 0 ? (
                  <p className="mt-2 border-t border-border pt-2 text-xs text-text-muted">
                    All operational queues are clear.
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="hidden items-center gap-2 rounded-md border border-border bg-surface-elevated px-2.5 py-1 md:flex">
            <Avatar name={user?.name ?? 'Admin'} size="sm" />
            <div className="min-w-0 leading-tight">
              <p className="max-w-[120px] truncate text-xs font-semibold text-ink">
                {user?.name ?? 'Admin'}
              </p>
              <p className="text-[11px] text-text-muted">
                {user ? roleLabel(user.role) : 'Admin'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void onSignOut()}
            className="inline-flex min-h-touch min-w-touch items-center justify-center gap-2 rounded-md border border-border bg-surface-elevated px-3 text-sm font-semibold text-ink hover:border-ink/30 lg:hidden"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
