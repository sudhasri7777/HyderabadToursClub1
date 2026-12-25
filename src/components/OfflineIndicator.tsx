import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-[12px] bg-[#0E131F] border border-white/15 px-3.5 py-2 text-[12.5px] font-medium text-white shadow-lg"
    >
      <WifiOff className="w-4 h-4 text-[#FCD34D] shrink-0" />
      <span>Offline Mode — Viewing cached tour schedules</span>
    </div>
  );
}
