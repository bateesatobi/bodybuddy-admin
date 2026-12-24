import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';

export function OfflineBanner() {
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (online) return null;

  return (
    <div
      className="flex items-center justify-center gap-2 bg-warning-bg px-4 py-2 text-sm font-medium text-warning"
      role="alert"
    >
      <WifiOff className="h-4 w-4" aria-hidden />
      You are offline — reconnect to load or save changes.
    </div>
  );
}
