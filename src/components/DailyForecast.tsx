import React, { useState } from 'react';
import { Moon, Umbrella } from 'lucide-react';
import {
  getWeatherInfo,
  generateHourlyItems,
  getMoonPhaseInfo,
  getLunarPhase,
  parseLocalDate,
} from '../utils/weather';
import { HourlyScrollList } from './HourlyForecast';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

export const DailyForecast = React.memo(function DailyForecast() {
  const weatherData = useWeatherStore((s) => s.weatherData);
  const showSunEvents = useWeatherStore((s) => s.showSunEvents);
  const showMoonPhase = useWeatherStore((s) => s.showMoonPhase);
  const tideData = useWeatherStore((s) => s.tideData);
  const language = useWeatherStore((s) => s.language);
  const [expandedDayIndex, setExpandedDayIndex] = useState<number | null>(null);

  if (!weatherData) return null;

  const { daily, hourly } = weatherData;
  const locale = language || i18n.locale;

  const allMaxes = daily.temperature_2m_max.slice(1);
  const allMins = daily.temperature_2m_min.slice(1);
  const globalMin = allMins.length ? Math.min(...allMins) : 0;
  const globalMax = allMaxes.length ? Math.max(...allMaxes) : 1;
  const globalSpan = Math.max(1, globalMax - globalMin);

  const forecast = daily.time.slice(1).map((time, i) => {
    const index = i + 1;
    const date = parseLocalDate(time);
    const dayStr = date.toLocaleDateString(locale, { weekday: 'short' });
    const dateStr = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    const info = getWeatherInfo(daily.weathercode[index], true, locale);
    const maxTemp = Math.round(daily.temperature_2m_max[index]);
    const minTemp = Math.round(daily.temperature_2m_min[index]);
    const precipProb = daily.precipitation_probability_max?.[index] ?? 0;
    const phase = getLunarPhase(date);
    const moonPhaseStr = getMoonPhaseInfo(phase, locale);
    const leftPct = ((daily.temperature_2m_min[index] - globalMin) / globalSpan) * 100;
    const widthPct = Math.max(
      10,
      ((daily.temperature_2m_max[index] - daily.temperature_2m_min[index]) / globalSpan) * 100
    );

    return {
      index,
      day: dayStr,
      date: dateStr,
      minTemp,
      maxTemp,
      precipProb,
      leftPct,
      widthPct,
      icon: info.icon,
      moonPhaseStr,
    };
  });

  return (
    <section className="section-block" aria-label={i18n.t('dailyForecast', { locale })}>
      <h2 className="section-title">{i18n.t('dailyForecast', { locale })}</h2>

      <div className="daily-list">
        {forecast.map((item) => {
          const Icon = item.icon;
          const isExpanded = expandedDayIndex === item.index;

          return (
            <div key={item.index} className="daily-card">
              <button
                type="button"
                className="daily-row"
                aria-expanded={isExpanded}
                onClick={() => setExpandedDayIndex(isExpanded ? null : item.index)}
              >
                <div className="daily-day-col">
                  <span className="daily-day">{item.day}</span>
                  <span className="daily-date">{item.date}</span>
                </div>

                <div className="daily-icon-col">
                  <Icon size={22} aria-hidden="true" />
                  {item.precipProb >= 20 && (
                    <span className="precip-badge">
                      <Umbrella size={10} aria-hidden="true" />
                      {Math.round(item.precipProb)}%
                    </span>
                  )}
                </div>

                <div className="daily-right-col">
                  {showMoonPhase && item.moonPhaseStr && (
                    <span className="daily-moon">
                      <Moon size={11} aria-hidden="true" />
                      <span>{item.moonPhaseStr}</span>
                    </span>
                  )}
                  <span className="daily-min">{item.minTemp}°</span>
                  <div className="range-track" aria-hidden="true">
                    <div
                      className="range-fill"
                      style={{
                        left: `${Math.min(90, Math.max(0, item.leftPct))}%`,
                        width: `${Math.min(100 - Math.max(0, item.leftPct), item.widthPct)}%`,
                      }}
                    />
                  </div>
                  <span className="daily-max">{item.maxTemp}°</span>
                </div>
              </button>

              {isExpanded && (
                <div className="daily-expanded">
                  <HourlyScrollList
                    items={generateHourlyItems(
                      hourly,
                      daily,
                      item.index * 24,
                      24,
                      false,
                      showSunEvents,
                      tideData,
                      locale
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
});
