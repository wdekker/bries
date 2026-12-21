import { RefreshCcw } from 'lucide-react';
import { useServiceWorkerUpdate } from '../hooks/useServiceWorkerUpdate';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

export function UpdateBanner() {
  const { updateAvailable, applyUpdate } = useServiceWorkerUpdate();
  const language = useWeatherStore((s) => s.language);

  if (!updateAvailable) return null;

  const locale = language || i18n.locale;

  return (
    <div data-testid="update-banner" role="status" className="update-banner">
      <span>{i18n.t('updateAvailable', { locale })}</span>
      <button
        type="button"
        aria-label={i18n.t('reload', { locale })}
        onClick={applyUpdate}
        className="update-banner__btn"
      >
        <RefreshCcw size={14} aria-hidden="true" />
        <span>{i18n.t('reload', { locale })}</span>
      </button>
    </div>
  );
}
