import React from 'react';
import { Wind, Moon, Waves, Thermometer, Droplets, Sun } from 'lucide-react';
import {
  getWeatherInfo,
  formatWindSpeed,
  formatWindDirection,
  getMoonPhaseInfo,
  getLunarPhase,
} from '../utils/weather';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

export const CurrentWeather = React.memo(function CurrentWeather() {
  const weatherData = useWeatherStore((s) => s.weatherData);
  const cityName = useWeatherStore((s) => s.cityName);
  const lastFetchedTime = useWeatherStore((s) => s.lastFetchedTime);
  const showMoonPhase = useWeatherStore((s) => s.showMoonPhase);
  const showTides = useWeatherStore((s) => s.showTides);
  const tideData = useWeatherStore((s) => s.tideData);
  const windUnit = useWeatherStore((s) => s.windUnit);
  const selectedDate = useWeatherStore((s) => s.selectedDate);
  const language = useWeatherStore((s) => s.language);

  if (!weatherData) return null;

  const isDay = weatherData.current_weather.is_day === 1;
  const locale = language || i18n.locale;
  const currentInfo = getWeatherInfo(weatherData.current_weather.weathercode, isDay, locale);
  const CurrentIcon = currentInfo.icon;

  const displayDate = selectedDate || new Date();

  const currentPrefix = weatherData.current_weather.time?.substring(0, 13) + ':00';
  let currentHourIdx = weatherData.hourly?.time?.findIndex((t) => t === currentPrefix) ?? -1;
  if (currentHourIdx === -1) currentHourIdx = 0;

  const feelsLikeVal = weatherData.hourly?.apparent_temperature?.[currentHourIdx];
  const humidityVal = weatherData.hourly?.relativehumidity_2m?.[currentHourIdx];
  const uvVal = weatherData.hourly?.uv_index?.[currentHourIdx];
  const windDirDeg =
    weatherData.current_weather.winddirection ?? weatherData.hourly?.winddirection_10m?.[currentHourIdx];
  const windDirStr = formatWindDirection(windDirDeg);

  let localTimeStr: string | null = null;
  if (weatherData.timezone) {
    try {
      const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (weatherData.timezone !== deviceTz) {
        localTimeStr = new Date().toLocaleTimeString(locale, {
          timeZone: weatherData.timezone,
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    } catch {
      // Ignore invalid timezone strings
    }
  }

  const phase = getLunarPhase(displayDate);
  const moonPhaseStr = getMoonPhaseInfo(phase, locale);

  let todaysTides: NonNullable<typeof tideData>['extremes'] = [];
  if (showTides && tideData?.extremes) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    todaysTides = tideData.extremes.filter((e) => {
      const t = new Date(e.time).getTime();
      return t >= today.getTime() && t < tomorrow.getTime();
    });
  }

  const weekday = displayDate.toLocaleDateString(locale, { weekday: 'long' });
  const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);

  return (
    <section className="current-weather" aria-label={cityName}>
      <h1 className="city-title">{cityName}</h1>
      <p className="date-subtitle">
        {capitalizedWeekday}, {displayDate.toLocaleDateString(locale, { day: 'numeric', month: 'long' })}
        {lastFetchedTime
          ? ` • ${i18n.t('updated', { locale })} ${lastFetchedTime.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`
          : ''}
      </p>

      {showMoonPhase && moonPhaseStr && (
        <p className="meta-line">
          <Moon size={14} aria-hidden="true" />
          <span>{moonPhaseStr}</span>
        </p>
      )}

      {localTimeStr && !weatherData.current_weather.is_historical && (
        <p className="meta-line">
          {i18n.t('localTime', { locale })}: {localTimeStr} (
          {weatherData.timezone_abbreviation || weatherData.timezone})
        </p>
      )}

      {weatherData.current_weather.is_historical && (
        <p className="historical-note">{i18n.t('historicalTimeNote', { locale })}</p>
      )}

      <div className="temp-hero">
        <CurrentIcon size={76} strokeWidth={1.5} aria-hidden="true" />
        <span className="temp-value">{Math.round(weatherData.current_weather.temperature)}°</span>
      </div>
      <p className="condition-label">{currentInfo.label}</p>

      <div className="stats-card">
        <div className="stat-item">
          <Wind size={18} aria-hidden="true" />
          <span className="stat-value">
            {formatWindSpeed(weatherData.current_weather.windspeed, windUnit)}
            {windDirStr ? ` ${windDirStr}` : ''}
          </span>
          <span className="stat-label">{i18n.t('wind', { locale })}</span>
        </div>
        <div className="stat-divider" aria-hidden="true" />
        <div className="stat-item">
          <span className="stat-value">{Math.round(weatherData.daily.temperature_2m_max[0])}°</span>
          <span className="stat-label">{i18n.t('high', { locale })}</span>
        </div>
        <div className="stat-divider" aria-hidden="true" />
        <div className="stat-item">
          <span className="stat-value">{Math.round(weatherData.daily.temperature_2m_min[0])}°</span>
          <span className="stat-label">{i18n.t('low', { locale })}</span>
        </div>
      </div>

      {(feelsLikeVal !== undefined || humidityVal !== undefined || uvVal !== undefined) && (
        <div className="stats-card stats-card--secondary">
          <div className="stat-item">
            <Thermometer size={17} aria-hidden="true" />
            <span className="stat-value">
              {feelsLikeVal !== undefined ? `${Math.round(feelsLikeVal)}°` : '—'}
            </span>
            <span className="stat-label">{i18n.t('feelsLike', { locale })}</span>
          </div>
          <div className="stat-divider" aria-hidden="true" />
          <div className="stat-item">
            <Droplets size={17} aria-hidden="true" />
            <span className="stat-value">
              {humidityVal !== undefined ? `${Math.round(humidityVal)}%` : '—'}
            </span>
            <span className="stat-label">{i18n.t('humidity', { locale })}</span>
          </div>
          <div className="stat-divider" aria-hidden="true" />
          <div className="stat-item">
            <Sun
              size={17}
              color={uvVal !== undefined && uvVal > 5 ? '#fbbf24' : 'currentColor'}
              aria-hidden="true"
            />
            <span className={`stat-value${uvVal !== undefined && uvVal > 5 ? ' stat-value--warn' : ''}`}>
              {uvVal !== undefined ? `${Math.round(uvVal)}` : '—'}
            </span>
            <span className="stat-label">{i18n.t('uvIndex', { locale })}</span>
          </div>
        </div>
      )}

      {showTides && tideData && todaysTides.length > 0 && (
        <div className="tides-card">
          <div className="tides-header">
            <Waves size={18} color="#93c5fd" aria-hidden="true" />
            <span>{i18n.t('todaysTides', { locale })}</span>
          </div>
          <div className="tides-grid">
            {todaysTides.slice(0, 4).map((tide, idx) => (
              <div key={`tide-${idx}`} className="tide-item">
                <span className="tide-time">
                  {new Date(tide.time).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                </span>
                <span>{tide.type === 'high' ? i18n.t('highTide', { locale }) : i18n.t('lowTide', { locale })}</span>
                <span className="tide-height">{tide.height.toFixed(2)}m</span>
              </div>
            ))}
          </div>
          <p className="tides-meta">
            {i18n.t('station', { locale })}: {tideData.meta.station.name} ({tideData.meta.station.distance}km) •{' '}
            {i18n.t('retrieved', { locale })}:{' '}
            {new Date(tideData.retrievedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      )}
    </section>
  );
});
