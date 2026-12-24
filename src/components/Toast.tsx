import { cn } from '@/lib/utils';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type ToastTone = 'info' | 'success' | 'warning' | 'error';

interface ToastItem {
  id: string;
  title: string;
  message?: string;
  tone: ToastTone;
}

interface ToastContextValue {
  push: (item: Omit<ToastItem, 'id'>) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setItems((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (item: Omit<ToastItem, 'id'>) => {
      const id = crypto.randomUUID();
      setItems((prev) => [...prev, { ...item, id }]);
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        setItems((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
      timersRef.current.set(id, timer);
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
        {items.map((item) => (
          <ToastView key={item.id} item={item} onDismiss={() => dismiss(item.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastView({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const isUrgent = item.tone === 'error' || item.tone === 'warning';
  const Icon =
    item.tone === 'success'
      ? CheckCircle2
      : item.tone === 'error'
        ? XCircle
        : item.tone === 'warning'
          ? AlertTriangle
          : Info;

  const iconTone =
    item.tone === 'success'
      ? 'text-success'
      : item.tone === 'error'
        ? 'text-danger'
        : item.tone === 'warning'
          ? 'text-warning'
          : 'text-map-route';

  return (
    <div
      role={isUrgent ? 'alert' : 'status'}
      aria-live={isUrgent ? 'assertive' : 'polite'}
      className={cn(
        'pointer-events-auto flex gap-3 rounded-lg border bg-surface-elevated p-4 shadow-raised',
        item.tone === 'success' && 'border-success/30',
        item.tone === 'error' && 'border-danger/30',
        item.tone === 'warning' && 'border-warning/30',
        item.tone === 'info' && 'border-border',
      )}
    >
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', iconTone)} aria-hidden />
      <div className="flex-1">
        <p className="font-semibold text-ink">{item.title}</p>
        {item.message ? <p className="text-sm text-text-muted">{item.message}</p> : null}
      </div>
      <button
        type="button"
        className="min-h-touch min-w-touch inline-flex items-center justify-center rounded-md text-text-muted hover:bg-paper"
        aria-label="Dismiss notification"
        onClick={onDismiss}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
