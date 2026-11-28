import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useVerifyOtp } from '@/api/hooks';
import { roleLabel, useAuthStore } from '@/store/authStore';
import { mockAdminUsers } from '@boda/mock';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Siren,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';

export function LoginPage() {
  const user = useAuthStore((s) => s.user);
  const step = useAuthStore((s) => s.step);
  const loginStarted = useAuthStore((s) => s.loginStarted);
  const otpVerified = useAuthStore((s) => s.otpVerified);
  const demoLoginAs = useAuthStore((s) => s.demoLoginAs);
  const pendingEmail = useAuthStore((s) => s.pendingEmail);
  const logout = useAuthStore((s) => s.logout);
  const verifyOtp = useVerifyOtp();

  const [email, setEmail] = useState('admin@bodybuddy.ug');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>();

  if (user) return <Navigate to="/" replace />;

  const onEmailSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    if (!email.includes('@')) {
      setError('Enter a valid work email');
      return;
    }
    if (password.length < 4) {
      setError('Enter your password');
      return;
    }
    loginStarted(email);
  };

  const onOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    try {
      const admin = await verifyOtp.mutateAsync({ email: pendingEmail || email, code });
      otpVerified(admin);
    } catch {
      setError('Invalid code — try 123456 for demo');
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-ink lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-20 -right-16 h-72 w-72 rounded-full bg-danger/20 blur-3xl"
          aria-hidden
        />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-base font-extrabold text-onPrimary">
              BB
            </span>
            <div>
              <p className="text-lg font-bold text-white">BodyBuddy</p>
              <p className="text-sm text-white/55">Safety operations</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-8">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-primary">
              Shared-trip safety network
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white xl:text-5xl">
              Watch every shared trip. Answer every panic.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/65">
              BodyBuddy members share trips in-app. Ops sees live routes, anomalies, and yearly
              Pesapal subscriptions in one workspace.
            </p>
          </div>

          <ul className="space-y-4">
            {[
              {
                icon: Siren,
                title: 'Panic command center',
                body: 'Live location, playbook, silent alerts, and escalation.',
              },
              {
                icon: MapPin,
                title: 'Shared trips map',
                body: 'Who is watching whom — route progress and anomalies.',
              },
              {
                icon: ShieldCheck,
                title: 'Yearly subscriptions',
                body: 'Pesapal · card, MTN MoMo, Airtel Money.',
              },
            ].map((item) => (
              <li
                key={item.title}
                className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                  <item.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-semibold text-white">{item.title}</p>
                  <p className="mt-0.5 text-sm text-white/55">{item.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-white/40">
          © {new Date().getFullYear()} BodyBuddy · Authorized personnel only
        </p>
      </aside>

      <main className="flex flex-col justify-center bg-paperAdmin px-6 py-12 sm:px-10 lg:px-16 xl:px-24">
        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-8 lg:hidden">
            <div className="mb-6 flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-sm font-extrabold text-onPrimary">
                BB
              </span>
              <p className="text-base font-bold text-ink">BodyBuddy Admin</p>
            </div>
          </div>

          {step === 'credentials' ? (
            <>
              <div className="mb-8">
                <h2 className="text-3xl font-extrabold tracking-tight text-ink">Welcome back</h2>
                <p className="mt-2 text-sm text-text-muted">
                  Sign in with your work email. A two-step code is required next.
                </p>
              </div>

              <form onSubmit={onEmailSubmit} className="space-y-5">
                <Input
                  label="Work email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftSlot={<Mail className="h-4 w-4" />}
                  placeholder="you@bodybuddy.ug"
                />
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  leftSlot={<Lock className="h-4 w-4" />}
                  rightSlot={
                    <button
                      type="button"
                      className="text-text-muted hover:text-ink"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((v) => !v)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  }
                />
                <div className="flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-sm text-text-muted">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-border-input accent-primary"
                    />
                    Remember this device
                  </label>
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-ink underline-offset-2 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                {error ? (
                  <p
                    className="rounded-md border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger-fg"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}
                <Button type="submit" fullWidth size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Continue
                </Button>
              </form>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => logout()}
                className="mb-6 inline-flex min-h-touch items-center gap-2 text-sm font-semibold text-text-muted hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to email
              </button>
              <div className="mb-8">
                <h2 className="text-3xl font-extrabold tracking-tight text-ink">Check your inbox</h2>
                <p className="mt-2 text-sm text-text-muted">
                  Enter the 6-digit code sent to{' '}
                  <span className="font-semibold text-ink">{pendingEmail}</span>
                </p>
              </div>
              <form onSubmit={onOtpSubmit} className="space-y-5">
                <Input
                  label="Verification code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="••••••"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  leftSlot={<Lock className="h-4 w-4" />}
                  className="tracking-[0.35em]"
                />
                {error ? (
                  <p
                    className="rounded-md border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger-fg"
                    role="alert"
                  >
                    {error}
                  </p>
                ) : null}
                <Button
                  type="submit"
                  fullWidth
                  size="lg"
                  disabled={verifyOtp.isPending || code.length < 6}
                >
                  {verifyOtp.isPending ? 'Verifying…' : 'Verify & sign in'}
                </Button>
                <p className="text-center text-sm text-text-muted">
                  Didn’t get a code?{' '}
                  <button
                    type="button"
                    className="font-semibold text-ink underline-offset-2 hover:underline"
                  >
                    Resend
                  </button>
                </p>
              </form>
            </>
          )}

          <div className="mt-10 border-t border-border pt-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Quick demo access
            </p>
            <div className="grid gap-2">
              {mockAdminUsers.map((admin) => (
                <button
                  key={admin.id}
                  type="button"
                  onClick={() => demoLoginAs(admin)}
                  className="flex min-h-touch items-center justify-between rounded-xl border border-border bg-surface-elevated px-4 text-left transition-colors hover:border-ink/30 hover:bg-paper"
                >
                  <span>
                    <span className="block text-sm font-semibold text-ink">{admin.name}</span>
                    <span className="block text-xs text-text-muted">
                      {roleLabel(admin.role)} · {admin.city}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-text-muted" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
