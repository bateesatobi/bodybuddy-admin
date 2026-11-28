import { Avatar } from '@/components/Avatar';
import { Chip } from '@/components/Chip';
import { Input } from '@/components/Input';
import { useAuthStore } from '@/store/authStore';
import { Bell, Calendar, LogOut, Radio, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function Topbar() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const onSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="z-20 shrink-0 border-b border-border bg-paperAdmin/90 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="w-full min-w-[200px] flex-1 sm:max-w-md">
          <Input
            aria-label="Search admin"
            placeholder="Search riders, trips, plates…"
            leftSlot={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Chip tone="live" dot className="min-h-touch">
            <Radio className="h-3.5 w-3.5" />
            Live
          </Chip>
          <button
            type="button"
            className="inline-flex min-h-touch items-center gap-2 rounded-md border border-border bg-surface-elevated px-3 text-sm font-medium text-ink"
            aria-label="Date range"
          >
            <Calendar className="h-4 w-4" />
            Last 7 days
          </button>
          <button
            type="button"
            className="relative inline-flex min-h-touch min-w-touch items-center justify-center rounded-md border border-border bg-surface-elevated text-ink"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
              2
            </span>
          </button>
          <Avatar name={user?.name ?? 'Admin One'} size="md" />
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex min-h-touch items-center gap-2 rounded-md border border-border bg-surface-elevated px-3 text-sm font-semibold text-ink hover:border-ink/30"
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}