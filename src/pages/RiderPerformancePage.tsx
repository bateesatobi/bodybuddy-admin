import {
  useAssignCoaching,
  useRiders,
  useSaveScoreWeights,
  useScoreWeights,
  useWarnRider,
} from '@/api/hooks';
import { Button } from '@/components/Button';
import { Card, CardHeader } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorBanner } from '@/components/ErrorBanner';
import { Input } from '@/components/Input';
import { RatingStars } from '@/components/RatingStars';
import { ScoreBar } from '@/components/ScoreBar';
import { Skeleton } from '@/components/Skeleton';
import { useToast } from '@/components/Toast';
import { PageHeader } from '@/components/admin/PageHeader';
import { AdminLayout } from '@/layouts/AdminLayout';
import { useAuthStore } from '@/store/authStore';
import { Pencil, X } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';

export function RiderPerformancePage() {
  const canAccess = useAuthStore((s) => s.canAccess);
  const canEditWeights = canAccess('settings');

  const riders = useRiders();
  const weightsQuery = useScoreWeights(canEditWeights);
  const saveWeights = useSaveScoreWeights();
  const warnRider = useWarnRider();
  const assignCoaching = useAssignCoaching();
  const toast = useToast();

  const [busyRiderId, setBusyRiderId] = useState<string | null>(null);
  const [weightsModalOpen, setWeightsModalOpen] = useState(false);
  const [safetyPct, setSafetyPct] = useState('40');
  const [punctualityPct, setPunctualityPct] = useState('30');
  const [ratingPct, setRatingPct] = useState('30');
  const [weightsError, setWeightsError] = useState<string>();

  const leaderboard = useMemo(
    () => [...(riders.data ?? [])].sort((a, b) => b.safetyScore - a.safetyScore),
    [riders.data],
  );

  const needsAttention = useMemo(
    () =>
      leaderboard.filter(
        (r) => (r.safetyScore > 0 && r.safetyScore < 80) || r.incidents > 0 || r.trainingOverdue,
      ),
    [leaderboard],
  );

  useEffect(() => {
    if (!weightsModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWeightsModalOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [weightsModalOpen]);

  const openWeightsModal = () => {
    const w = weightsQuery.data ?? { safety: 0.4, punctuality: 0.3, rating: 0.3 };
    setSafetyPct(String(Math.round(w.safety * 100)));
    setPunctualityPct(String(Math.round(w.punctuality * 100)));
    setRatingPct(String(Math.round(w.rating * 100)));
    setWeightsError(undefined);
    setWeightsModalOpen(true);
  };

  const handleSaveWeights = async (e: FormEvent) => {
    e.preventDefault();
    setWeightsError(undefined);
    const s = Number(safetyPct);
    const p = Number(punctualityPct);
    const r = Number(ratingPct);
    if ([s, p, r].some((n) => Number.isNaN(n) || n < 0 || n > 100)) {
      setWeightsError('Enter valid percentages between 0 and 100.');
      return;
    }
    if (Math.abs(s + p + r - 100) > 0.5) {
      setWeightsError(`Weights must add up to 100% (currently ${s + p + r}%).`);
      return;
    }
    try {
      await saveWeights.mutateAsync({
        safety: Number((s / 100).toFixed(2)),
        punctuality: Number((p / 100).toFixed(2)),
        rating: Number((r / 100).toFixed(2)),
      });
      toast.push({
        tone: 'success',
        title: 'Score weights updated',
        message: `Safety ${s}% · Punctuality ${p}% · Rating ${r}%`,
      });
      setWeightsModalOpen(false);
    } catch (err) {
      setWeightsError(err instanceof Error ? err.message : 'Failed to save score weights.');
    }
  };

  const handleWarn = async (riderId: string, riderName: string) => {
    setBusyRiderId(riderId);
    try {
      const res = await warnRider.mutateAsync({ id: riderId });
      toast.push({
        tone: 'warning',
        title: res.message || 'Warning sent',
        message: riderName,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Unable to send warning',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusyRiderId(null);
    }
  };

  const handleCoaching = async (riderId: string, riderName: string) => {
    setBusyRiderId(riderId);
    try {
      const res = await assignCoaching.mutateAsync({ id: riderId });
      toast.push({
        tone: 'success',
        title: res.message || 'Coaching assigned',
        message: riderName,
      });
    } catch (err) {
      toast.push({
        tone: 'error',
        title: 'Unable to assign coaching',
        message: err instanceof Error ? err.message : 'Please try again.',
      });
    } finally {
      setBusyRiderId(null);
    }
  };

  const activeWeights = weightsQuery.data ?? { safety: 0.4, punctuality: 0.3, rating: 0.3 };
  const weightRows = [
    { label: 'Safety & incidents', value: `${Math.round(activeWeights.safety * 100)}%` },
    { label: 'Punctuality & compliance', value: `${Math.round(activeWeights.punctuality * 100)}%` },
    { label: 'Passenger ratings', value: `${Math.round(activeWeights.rating * 100)}%` },
  ];

  return (
    <AdminLayout>
      <PageHeader title="Rider performance" subtitle="Safety score leaderboard and coaching" />

      {riders.isError ? (
        <ErrorBanner
          title="Unable to load rider performance data"
          message={riders.error?.message}
          onRetry={() => void riders.refetch()}
        />
      ) : null}

      <Card className="mb-6">
        <CardHeader title="Leaderboard" subtitle="All riders ranked by composite safety score" />
        {riders.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : leaderboard.length === 0 ? (
          <EmptyState
            title="No riders to rank yet"
            description="Performance scores will appear once riders are onboarded."
          />
        ) : (
          <ol className="space-y-3">
            {leaderboard.map((rider, index) => (
              <li
                key={rider.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border px-4 py-3"
              >
                <div className="flex min-w-[200px] items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-ink">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{rider.name}</p>
                    <p className="truncate text-xs text-text-muted">
                      {rider.plate} · {rider.stage}
                    </p>
                  </div>
                </div>
                <div className="flex min-w-[220px] flex-1 items-center justify-end gap-4 sm:max-w-sm">
                  <div className="min-w-[120px] flex-1">
                    <ScoreBar score={rider.safetyScore} label="Safety" />
                  </div>
                  <div className="shrink-0">
                    {rider.rating > 0 ? (
                      <RatingStars value={rider.rating} />
                    ) : (
                      <span className="text-xs text-text-muted">No ratings</span>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Needs attention" subtitle="Low score, incidents, or overdue training" />
          {riders.isLoading ? (
            <Skeleton className="h-36" />
          ) : needsAttention.length === 0 ? (
            <EmptyState
              title="No riders flagged"
              description="All active riders currently meet safety and training thresholds."
            />
          ) : (
            <ul className="space-y-3">
              {needsAttention.map((rider) => (
                <li key={rider.id} className="rounded-md border border-border p-3">
                  <p className="font-semibold text-ink">{rider.name}</p>
                  <p className="text-xs text-text-muted">
                    Score {rider.safetyScore} · {rider.incidents} incident
                    {rider.incidents === 1 ? '' : 's'}
                    {rider.trainingOverdue ? ' · Training overdue' : ''}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyRiderId === rider.id}
                      onClick={() => void handleWarn(rider.id, rider.name)}
                    >
                      Send warning
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyRiderId === rider.id}
                      onClick={() => void handleCoaching(rider.id, rider.name)}
                    >
                      Assign coaching
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Score weights"
            subtitle="Composite safety score formula"
            action={
              canEditWeights ? (
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Pencil className="h-4 w-4" />}
                  onClick={openWeightsModal}
                >
                  Edit weights
                </Button>
              ) : null
            }
          />
          {weightsQuery.isError ? (
            <ErrorBanner
              title="Failed to load score weights"
              message={weightsQuery.error?.message}
              onRetry={() => void weightsQuery.refetch()}
            />
          ) : weightsQuery.isLoading ? (
            <Skeleton className="h-28" />
          ) : (
            <ul className="space-y-2">
              {weightRows.map((w) => (
                <li
                  key={w.label}
                  className="flex justify-between rounded-md bg-paper px-3 py-2 text-sm"
                >
                  <span className="font-medium text-ink">{w.label}</span>
                  <span className="font-semibold text-ink">{w.value}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {weightsModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-weights-title"
        >
          <Card className="w-full max-w-md" padding="lg">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 id="edit-weights-title" className="text-lg font-bold text-ink">
                Edit score weights
              </h2>
              <button
                type="button"
                onClick={() => setWeightsModalOpen(false)}
                className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-md text-text-muted hover:bg-paper hover:text-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveWeights} className="space-y-4">
              <Input
                label="Safety & incidents (%)"
                type="number"
                min={0}
                max={100}
                value={safetyPct}
                onChange={(e) => setSafetyPct(e.target.value)}
              />
              <Input
                label="Punctuality & compliance (%)"
                type="number"
                min={0}
                max={100}
                value={punctualityPct}
                onChange={(e) => setPunctualityPct(e.target.value)}
              />
              <Input
                label="Passenger ratings (%)"
                type="number"
                min={0}
                max={100}
                value={ratingPct}
                onChange={(e) => setRatingPct(e.target.value)}
              />
              <p className="text-xs text-text-muted">
                Total: {(Number(safetyPct) || 0) + (Number(punctualityPct) || 0) + (Number(ratingPct) || 0)}% (must equal 100%)
              </p>
              {weightsError ? (
                <p
                  role="alert"
                  className="rounded-md border border-danger/25 bg-danger-bg px-3 py-2 text-sm text-danger-fg"
                >
                  {weightsError}
                </p>
              ) : null}
              <div className="flex justify-end gap-2 pt-2">
                <Button variant="secondary" onClick={() => setWeightsModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saveWeights.isPending}>
                  {saveWeights.isPending ? 'Saving…' : 'Save weights'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </AdminLayout>
  );
}
