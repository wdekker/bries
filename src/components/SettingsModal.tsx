import React, { useState, useEffect, useRef, useId } from 'react';
import { X, Download, Sunrise, Moon, Waves, Leaf, ChevronDown, ChevronUp } from 'lucide-react';
import type { TemperatureUnit, WindSpeedUnit } from '../types/weather';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { i18n } from '../utils/i18n';
import { useWeatherStore } from '../store/weatherStore';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onToggleUnit: (unit: TemperatureUnit) => void;
  onToggleWindUnit: (unit: WindSpeedUnit) => void;
  onToggleSunEvents: (value: boolean) => void;
  onToggleMoonPhase: (value: boolean) => void;
  onToggleTides: (value: boolean) => void;
  onToggleAirQuality: (value: boolean) => void;
  onChangeApiKey: (value: string) => void;
  onChangeLanguage: (lang: string) => void;
}

export const SettingsModal = React.memo(function SettingsModal({
  visible,
  onClose,
  onToggleUnit,
  onToggleWindUnit,
  onToggleSunEvents,
  onToggleMoonPhase,
  onToggleTides,
  onToggleAirQuality,
  onChangeApiKey,
  onChangeLanguage,
}: SettingsModalProps) {
  const unit = useWeatherStore((s) => s.unit);
  const windUnit = useWeatherStore((s) => s.windUnit);
  const showSunEvents = useWeatherStore((s) => s.showSunEvents);
  const showMoonPhase = useWeatherStore((s) => s.showMoonPhase);
  const showTides = useWeatherStore((s) => s.showTides);
  const showAirQuality = useWeatherStore((s) => s.showAirQuality);
  const stormglassApiKey = useWeatherStore((s) => s.stormglassApiKey);
  const language = useWeatherStore((s) => s.language);
  const languagePreference = useWeatherStore((s) => s.languagePreference);

  const { isInstallable, promptInstall } = usePWAInstall();
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (visible && !dialog.open) {
      dialog.showModal();
    } else if (!visible && dialog.open) {
      dialog.close();
    }
  }, [visible]);

  // Fallback light-dismiss for browsers without native <dialog closedby="any"> support (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || typeof HTMLDialogElement === 'undefined' || 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const locale = language || i18n.locale;

  const languageNames: Record<string, string> = {
    system: i18n.t('system', { locale }),
    en: 'English',
    de: 'Deutsch',
    fr: 'Français',
    nl: 'Nederlands',
  };
  const windUnits: WindSpeedUnit[] = ['km/h', 'mph', 'm/s', 'Beaufort', 'Knots'];

  return (
    <dialog
      ref={dialogRef}
      className="settings-dialog"
      aria-labelledby={titleId}
      onClose={() => {
        if (visible) onClose();
      }}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="settings-panel">
        <div className="settings-header">
          <h1 id={titleId} className="settings-title">
            {i18n.t('settings', { locale })}
          </h1>
          <button
            type="button"
            className="settings-close-btn"
            aria-label={i18n.t('cancel', { locale })}
            onClick={onClose}
          >
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <div className="settings-body">
          <div>
            <p className="settings-label">{i18n.t('language', { locale })}</p>
            <button
              type="button"
              className="settings-dropdown-btn"
              aria-expanded={langDropdownOpen}
              onClick={() => setLangDropdownOpen((prev) => !prev)}
            >
              <span>{languageNames[languagePreference] || languageNames[locale] || 'English'}</span>
              {langDropdownOpen ? (
                <ChevronUp size={20} aria-hidden="true" />
              ) : (
                <ChevronDown size={20} aria-hidden="true" />
              )}
            </button>

            {langDropdownOpen && (
              <div className="settings-dropdown-list">
                {['system', 'en', 'de', 'fr', 'nl'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    className={`settings-dropdown-item${languagePreference === lang ? ' settings-dropdown-item--active' : ''}`}
                    onClick={() => {
                      onChangeLanguage(lang);
                      setLangDropdownOpen(false);
                    }}
                  >
                    {languageNames[lang]}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="settings-label">{i18n.t('temperatureUnit', { locale })}</p>
            <div className="unit-row">
              <button
                type="button"
                className={`unit-btn${unit === 'C' ? ' unit-btn--active' : ''}`}
                onClick={() => onToggleUnit('C')}
              >
                {i18n.t('celsius', { locale })}
              </button>
              <button
                type="button"
                className={`unit-btn${unit === 'F' ? ' unit-btn--active' : ''}`}
                onClick={() => onToggleUnit('F')}
              >
                {i18n.t('fahrenheit', { locale })}
              </button>
            </div>
          </div>

          <div>
            <p className="settings-label">{i18n.t('windSpeedUnit', { locale })}</p>
            <div className="unit-row">
              {windUnits.map((wUnit) => (
                <button
                  key={wUnit}
                  type="button"
                  className={`unit-btn${windUnit === wUnit ? ' unit-btn--active' : ''}`}
                  onClick={() => onToggleWindUnit(wUnit)}
                >
                  {wUnit}
                </button>
              ))}
            </div>
          </div>

          {isInstallable && (
            <div className="settings-section">
              <p className="settings-label">{i18n.t('appInstallation', { locale })}</p>
              <button
                type="button"
                onClick={promptInstall}
                className="settings-link-btn settings-link-btn--primary"
              >
                <Download size={18} aria-hidden="true" />
                <span>{i18n.t('installBries', { locale })}</span>
              </button>
            </div>
          )}

          <div className="settings-section">
            <p className="settings-label">{i18n.t('timelineEvents', { locale })}</p>

            <label className="toggle-row">
              <span className="toggle-label">
                <Sunrise size={20} color="#f59e0b" aria-hidden="true" />
                <span>{i18n.t('sunriseAndSunset', { locale })}</span>
              </span>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={showSunEvents}
                onChange={(e) => onToggleSunEvents(e.target.checked)}
              />
            </label>

            <label className="toggle-row">
              <span className="toggle-label">
                <Moon size={20} aria-hidden="true" />
                <span>{i18n.t('moonPhase', { locale })}</span>
              </span>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={showMoonPhase}
                onChange={(e) => onToggleMoonPhase(e.target.checked)}
              />
            </label>

            <label className="toggle-row">
              <span className="toggle-label">
                <Leaf size={20} color="#4ade80" aria-hidden="true" />
                <span>{i18n.t('airQualityAndPollen', { locale })}</span>
              </span>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={showAirQuality}
                onChange={(e) => onToggleAirQuality(e.target.checked)}
              />
            </label>

            <label className="toggle-row">
              <span className="toggle-label">
                <Waves size={20} color="#60a5fa" aria-hidden="true" />
                <span>{i18n.t('tideEvents', { locale })}</span>
              </span>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={showTides}
                onChange={(e) => onToggleTides(e.target.checked)}
              />
            </label>

            {showTides && (
              <div className="api-key-box">
                <input
                  type="text"
                  className="api-key-input"
                  placeholder={i18n.t('stormglassPlaceholder', { locale })}
                  value={stormglassApiKey}
                  onChange={(e) => onChangeApiKey(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                />
                <a
                  href="https://stormglass.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  {i18n.t('getStormglassKey', { locale })}
                </a>
              </div>
            )}
          </div>

          <div className="settings-section">
            <p className="settings-label">{i18n.t('aboutBries', { locale })}</p>
            <p className="about-text">{i18n.t('aboutText', { locale })}</p>
            <a
              href="https://github.com/wdekker/bries"
              target="_blank"
              rel="noopener noreferrer"
              className="settings-link-btn"
            >
              {i18n.t('viewSource', { locale })}
            </a>
            <a
              href="https://dekker.dev/contact"
              target="_blank"
              rel="noopener noreferrer"
              className="settings-link-btn"
            >
              {i18n.t('contactDeveloper', { locale })}
            </a>
          </div>
        </div>
      </div>
    </dialog>
  );
});
