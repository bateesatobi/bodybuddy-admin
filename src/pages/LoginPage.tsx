import { useAdminLogin, useVerifyOtp } from '@/api/hooks';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { OtpBoxes } from '@/components/OtpBoxes';
import { useAuthStore } from '@/store/authStore';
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
import { Navigate } from 'react-router-dom';

export function LoginPage() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const step = useAuthStore((s) => s.step);
  const rememberDevice = useAuthStore((s) => s.rememberDevice);
  const setRememberDevice = useAuthStore((s) => s.setRememberDevice);
  const loginStarted = useAuthStore((s) => s.loginStarted);
  const otpVerified = useAuthStore((s) => s.otpVerified);
  const pendingEmail = useAuthStore((s) => s.pendingEmail);
  const logout = useAuthStore((s) => s.logout);
  const verifyOtp = useVerifyOtp();
  const adminLogin = useAdminLogin();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [expiresInSeconds, setExpiresInSeconds] = useState<number | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string>();

  if (user && accessToken) return <Navigate to="/" replace />;

  const onEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid work email address.');
      return;
    }
    if (password.length < 4) {
      setError('Enter your password.');
      return;
    }
    try {
      const res = await adminLogin.mutateAsync({ email: trimmedEmail, password });
      setExpiresInSeconds(res.expires_in_seconds ?? null);
      setCode('');
      loginStarted(trimmedEmail);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed. Please try again.');
    }
  };

  const onOtpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(undefined);
    try {
      const result = await verifyOtp.mutateAsync({
        email: pendingEmail || email.trim(),
        code: code.trim(),
      });
      otpVerified(result.user, {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid verification code.');
    }
  };

  const handleBackToEmail = () => {
    setCode('');
    setError(undefined);
    setExpiresInSeconds(null);
    logout();
  };

  const expiryMinutes = expiresInSeconds ? Math.max(1, Math.round(expiresInSeconds / 60)) : null;

  return (
    <div className="h-full overflow-y-auto bg-paperAdmin">
      <div className="grid min-h-full lg:grid-cols-2">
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
                <p className="text-sm text-white/65">Safety operations</p>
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
              <p className="mt-4 text-base leading-relaxed text-white/70">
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
                    <item.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <div>
                    <p className="font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-sm text-white/65">{item.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="relative z-10 text-xs text-white/50">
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
                    Sign in with your authorized work email and password. A 6-digit verification
                    code will be sent to your email.
                  </p>
                </div>

                <form onSubmit={onEmailSubmit} className="space-y-5" noValidate>
                  <Input
                    label="Work email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    leftSlot={<Mail className="h-4 w-4" />}
                    placeholder="you@bodybuddy.app"
                  />
                  <Input
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    leftSlot={<Lock className="h-4 w-4" />}
                    placeholder="Enter your password"
                    rightSlot={
                      <button
                        type="button"
                        className="inline-flex min-h-touch min-w-touch items-center justify-center text-text-muted hover:text-ink"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
                      <input
                        type="checkbox"
                        checked={rememberDevice}
                        onChange={(e) => setRememberDevice(e.target.checked)}
                        className="h-4 w-4 rounded border-border-input accent-primary"
                      />
                      Remember this device
                    </label>
                    <span className="text-xs text-text-muted">
                      Password reset? Contact your super admin.
                    </span>
                  </div>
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
                    disabled={adminLogin.isPending}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    {adminLogin.isPending ? 'Sending code…' : 'Continue'}
                  </Button>
                </form>
              </>
            ) : (
              <div className="flex min-h-[24rem] flex-col justify-center text-center">
                <button
                  type="button"
                  onClick={handleBackToEmail}
                  className="mb-8 inline-flex min-h-touch items-center justify-center gap-2 self-center text-sm font-semibold text-text-muted hover:text-ink"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to email
                </button>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-text-muted">
                  Two-step verification
                </p>
                <h2 className="text-3xl font-extrabold tracking-tight text-ink">Confirm sign-in</h2>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-text-muted">
                  Enter the 6-digit verification code sent to{' '}
                  <span className="font-semibold text-ink">{pendingEmail}</span>
                  {expiryMinutes ? `. Code expires in ${expiryMinutes} minutes.` : '.'}
                </p>
                <form onSubmit={onOtpSubmit} className="mt-8 space-y-6">
                  <OtpBoxes value={code} onChange={setCode} />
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
                </form>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
