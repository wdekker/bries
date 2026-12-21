import React from 'react';
import { Leaf } from 'lucide-react';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

function getAqiMeta(aqi: number, locale: string) {
  if (aqi <= 20) return { label: i18n.t('aqiGood', { locale }), color: '#4ade80' };
  if (aqi <= 40) return { label: i18n.t('aqiFair', { locale }), color: '#a3e635' };
  if (aqi <= 60) return { label: i18n.t('aqiModerate', { locale }), color: '#facc15' };
  if (aqi <= 80) return { label: i18n.t('aqiPoor', { locale }), color: '#fb923c' };
  if (aqi <= 100) return { label: i18n.t('aqiVeryPoor', { locale }), color: '#f87171' };
  return { label: i18n.t('aqiExtremelyPoor', { locale }), color: '#c084fc' };
}

export const AirQualityCard = React.memo(function AirQualityCard() {
  const showAirQuality = useWeatherStore((s) => s.showAirQuality);
  const airQualityData = useWeatherStore((s) => s.airQualityData);
  const weatherData = useWeatherStore((s) => s.weatherData);
  const language = useWeatherStore((s) => s.language);

  if (!showAirQuality || !airQualityData || weatherData?.current_weather?.is_historical) {
    return null;
  }

  const hasAqi = airQualityData.european_aqi !== null;
  const hasPm = airQualityData.pm2_5 !== null || airQualityData.pm10 !== null;
  const locale = language || i18n.locale;

  const pollenEntries = [
    { key: 'pollenGrass', value: airQualityData.pollen.grass },
    { key: 'pollenBirch', value: airQualityData.pollen.birch },
    { key: 'pollenAlder', value: airQualityData.pollen.alder },
    { key: 'pollenMugwort', value: airQualityData.pollen.mugwort },
    { key: 'pollenRagweed', value: airQualityData.pollen.ragweed },
    { key: 'pollenOlive', value: airQualityData.pollen.olive },
  ].filter((p): p is { key: string; value: number } => p.value !== null && p.value > 0);

  if (!hasAqi && !hasPm && pollenEntries.length === 0) return null;

  const aqiMeta = hasAqi ? getAqiMeta(airQualityData.european_aqi!, locale) : null;

  return (
    <section data-testid="air-quality-card" className="aq-card" aria-label={i18n.t('airQuality', { locale })}>
      <div className="aq-header">
        <h2 className="aq-title">
          <Leaf size={18} color={aqiMeta?.color || '#4ade80'} aria-hidden="true" />
          <span>{i18n.t('airQuality', { locale })}</span>
        </h2>
        {aqiMeta && (
          <div className="aq-badge" style={{ color: aqiMeta.color }}>
            <span className="aq-dot" style={{ backgroundColor: aqiMeta.color }} aria-hidden="true" />
            <span>
              {Math.round(airQualityData.european_aqi!)} • {aqiMeta.label}
            </span>
          </div>
        )}
      </div>

      {hasPm && (
        <div className="aq-metrics">
          {airQualityData.pm2_5 !== null && (
            <div className="aq-metric">
              <span className="aq-metric-label">PM2.5</span>
              <span className="aq-metric-val">{airQualityData.pm2_5.toFixed(1)} µg/m³</span>
            </div>
          )}
          {airQualityData.pm10 !== null && (
            <div className="aq-metric">
              <span className="aq-metric-label">PM10</span>
              <span className="aq-metric-val">{airQualityData.pm10.toFixed(1)} µg/m³</span>
            </div>
          )}
        </div>
      )}

      {pollenEntries.length > 0 && (
        <div className="pollen-section">
          <p className="pollen-title">{i18n.t('pollen', { locale })}</p>
          <div className="pollen-chips">
            {pollenEntries.map((item) => (
              <span key={item.key} className="pollen-chip">
                {i18n.t(item.key, { locale })}: {Math.round(item.value)}
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
});
