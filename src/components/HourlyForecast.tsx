import React, { useState, useRef } from 'react';
import {
  Sunrise,
  Sunset,
  Wind,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Umbrella,
  Thermometer,
  Sun,
  Waves,
} from 'lucide-react';
import {
  formatWindDirection,
  formatWindSpeed,
  generateHourlyItems,
  type HourlyTimelineItem,
} from '../utils/weather';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

export function HourlyScrollList({ items }: { items: HourlyTimelineItem[] }) {
  const windUnit = useWeatherStore((s) => s.windUnit);
  const language = useWeatherStore((s) => s.language);
  const [showDetails, setShowDetails] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const locale = language || i18n.locale;

  const scrollBy = (delta: number) => {
    listRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div>
      <div className="hourly-wrap">
        <button
          type="button"
          className="hourly-scroll-btn"
          aria-label="Scroll hourly forecast left"
          onClick={() => scrollBy(-260)}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        <div ref={listRef} className="hourly-list">
          {items.map((item, index) => {
            if (item.type === 'hour') {
              const Icon = item.icon;
              const windDir = formatWindDirection(item.windDirection);
              return (
                <div key={`hour-${index}`} className="hourly-card">
                  <span className="hourly-time">{item.timeStr}</span>
                  <Icon size={24} className="hourly-icon" aria-hidden="true" />
                  <span className="hourly-temp">{item.temp}</span>

                  {showDetails && (
                    <div className="hourly-details">
                      <div className="hourly-detail-row" style={{ color: item.precip > 0 ? '#7dd3fc' : undefined }}>
                        <Umbrella size={12} aria-hidden="true" />
                        <span>{item.precip}%</span>
                      </div>
                      <div className="hourly-detail-row">
                        <Wind size={12} aria-hidden="true" />
                        <span>
                          {formatWindSpeed(item.wind, windUnit)}
                          {windDir ? ` ${windDir}` : ''}
                        </span>
                      </div>
                      <div className="hourly-detail-row">
                        <Droplets size={12} aria-hidden="true" />
                        <span>{item.humidity}%</span>
                      </div>
                      <div className="hourly-detail-row">
                        <Thermometer size={12} aria-hidden="true" />
                        <span>{item.feelsLike}</span>
                      </div>
                      <div className="hourly-detail-row" style={{ color: item.uv > 5 ? '#fbbf24' : undefined }}>
                        <Sun size={12} aria-hidden="true" />
                        <span>UV {Math.round(item.uv)}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            if (item.type === 'sunrise' || item.type === 'sunset') {
              const isSunrise = item.type === 'sunrise';
              const SunIcon = isSunrise ? Sunrise : Sunset;
              return (
                <div key={`sun-${index}`} className="hourly-card">
                  <span className="hourly-time">{item.timeStr}</span>
                  <SunIcon
                    size={28}
                    color={isSunrise ? '#fbbf24' : '#fb923c'}
                    className="hourly-icon"
                    aria-hidden="true"
                  />
                  <span className="hourly-event-label">
                    {isSunrise ? i18n.t('sunrise', { locale }) : i18n.t('sunset', { locale })}
                  </span>
                </div>
              );
            }

            if (item.type !== 'tide') return null;

            const isHigh = item.tideType === 'high';
            return (
              <div key={`tide-${index}`} className="hourly-card">
                <span className="hourly-time">{item.timeStr}</span>
                <Waves
                  size={28}
                  color={isHigh ? '#3b82f6' : '#93c5fd'}
                  className="hourly-icon"
                  aria-hidden="true"
                />
                <span className="hourly-event-label">
                  {isHigh ? i18n.t('highTide', { locale }) : i18n.t('lowTide', { locale })}
                </span>
                <span className="hourly-time">{item.height.toFixed(2)}m</span>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="hourly-scroll-btn"
          aria-label="Scroll hourly forecast right"
          onClick={() => scrollBy(260)}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        className="details-toggle-btn"
        aria-expanded={showDetails}
        onClick={() => setShowDetails((prev) => !prev)}
      >
        {showDetails ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        <span>{showDetails ? i18n.t('hideDetails', { locale }) : i18n.t('moreDetails', { locale })}</span>
      </button>
    </div>
  );
}

export const HourlyForecast = React.memo(function HourlyForecast() {
  const weatherData = useWeatherStore((s) => s.weatherData);
  const showSunEvents = useWeatherStore((s) => s.showSunEvents);
  const tideData = useWeatherStore((s) => s.tideData);
  const language = useWeatherStore((s) => s.language);

  if (!weatherData) return null;

  const { hourly, daily } = weatherData;
  const currentHourString = weatherData.current_weather.time;
  const locale = language || i18n.locale;

  let startHourIndexToday = 0;
  const now = new Date();
  const currentHourPrefix = currentHourString.substring(0, 13) + ':00';
  let idx = hourly.time.findIndex((t) => t === currentHourPrefix);

  if (idx === -1) {
    idx = hourly.time.findIndex((t) => new Date(t).getTime() >= now.getTime() - 3600000);
  }
  if (idx !== -1) {
    startHourIndexToday = idx;
  }

  const items = generateHourlyItems(hourly, daily, startHourIndexToday, 24, true, showSunEvents, tideData, locale);

  return (
    <section className="section-block" aria-label={i18n.t('today', { locale })}>
      <h2 className="section-title">{i18n.t('today', { locale })}</h2>
      <HourlyScrollList items={items} />
    </section>
  );
});
