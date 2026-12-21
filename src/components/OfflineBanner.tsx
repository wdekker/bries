import { useState, useEffect } from 'react';
import { WifiOff } from 'lucide-react';
import { i18n } from '../utils/i18n';
import { useWeatherStore } from '../store/weatherStore';

interface OfflineBannerProps {
  lastFetchedTime: Date | null;
}

export function OfflineBanner({ lastFetchedTime }: OfflineBannerProps) {
  const language = useWeatherStore((s) => s.language);
  const [now, setNow] = useState(() => Date.now());
  const locale = language || i18n.locale;

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  let message = i18n.t('offlineBanner', { locale });
  if (lastFetchedTime) {
    const diffHours = Math.max(0, Math.round((now - lastFetchedTime.getTime()) / (1000 * 60 * 60)));
    const timeStr =
      diffHours === 0
        ? i18n.t('recently', { locale })
        : diffHours === 1
          ? i18n.t('hourAgo', { locale })
          : i18n.t('hoursAgo', { count: diffHours, locale });
    message = i18n.t('offlineBannerTimed', { time: timeStr, locale });
  }

  return (
    <div role="status" className="offline-banner">
      <WifiOff size={16} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
