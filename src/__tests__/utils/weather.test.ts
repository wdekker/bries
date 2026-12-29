import { describe, it, expect } from 'vitest';
import {
  getWeatherInfo,
  generateHourlyItems,
  parseLocalDate,
  formatWindDirection,
  formatWindSpeed,
  getWeatherGradient,
} from '../../utils/weather';
import { Sun, CloudRain, CloudDrizzle, CloudSnow } from 'lucide-react';
import type { TideData } from '../../types/weather';

const mockHourly = {
  time: Array.from({ length: 24 }, (_, i) => `2026-04-29T${i.toString().padStart(2, '0')}:00Z`),
  temperature_2m: Array(24).fill(10),
  weathercode: Array(24).fill(0),
};

const mockDaily = {
  time: ['2026-04-29'],
  sunrise: ['2026-04-29T06:00'],
  sunset: ['2026-04-29T20:00'],
};

describe('weather utils', () => {
  it('returns correct label and icon for clear sky', () => {
    const info = getWeatherInfo(0);
    expect(info.label).toBe('Clear Sky');
    expect(info.icon).toBe(Sun);
  });

  it('returns correct label and icon for rain', () => {
    const info = getWeatherInfo(61);
    expect(info.label).toBe('Rain');
    expect(info.icon).toBe(CloudRain);
  });

  it('handles freezing drizzle, freezing rain, rain showers, and snow showers WMO codes', () => {
    expect(getWeatherInfo(56).icon).toBe(CloudDrizzle);
    expect(getWeatherInfo(66).icon).toBe(CloudRain);
    expect(getWeatherInfo(80).icon).toBe(CloudRain);
    expect(getWeatherInfo(82).icon).toBe(CloudRain);
    expect(getWeatherInfo(85).icon).toBe(CloudSnow);
    expect(getWeatherInfo(86).icon).toBe(CloudSnow);
  });

  it('parses YYYY-MM-DD dates as local midnight without UTC day shift', () => {
    const d = parseLocalDate('2026-12-22');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(22);
    expect(d.getHours()).toBe(0);
  });

  it('formats wind direction degrees to compass points', () => {
    expect(formatWindDirection(0)).toBe('N');
    expect(formatWindDirection(90)).toBe('E');
    expect(formatWindDirection(225)).toBe('SW');
    expect(formatWindDirection(350)).toBe('N');
    expect(formatWindDirection(undefined)).toBe('');
  });

  it('formats wind speed across km/h, mph, m/s, Knots, and Beaufort', () => {
    expect(formatWindSpeed(36, 'km/h')).toBe('36.0 km/h');
    expect(formatWindSpeed(36, 'm/s')).toBe('10.0 m/s');
    expect(formatWindSpeed(10, 'mph')).toBe('6.2 mph');
    expect(formatWindSpeed(10, 'Knots')).toBe('5.4 kn');
    expect(formatWindSpeed(25, 'Beaufort')).toBe('Bft 4');
  });

  it('returns distinct adaptive gradients for weather conditions and day/night', () => {
    const clearDay = getWeatherGradient(0, true, false);
    const clearNight = getWeatherGradient(0, false, false);
    const storm = getWeatherGradient(95, true, false);
    expect(clearDay).not.toEqual(clearNight);
    expect(storm).not.toEqual(clearDay);
  });

  it('injects sunrise and sunset events correctly', () => {
    const items = generateHourlyItems(mockHourly, mockDaily, 0, 24, true);
    const sunEvents = items.filter((i) => i.type === 'sunrise' || i.type === 'sunset');
    expect(sunEvents.length).toBeGreaterThan(0);
    expect(sunEvents[0].type).toBe('sunrise');
  });

  it('injects tide events correctly', () => {
    const mockTideData: TideData = {
      extremes: [{ type: 'high', height: 1.5, time: '2026-04-29T10:00:00Z' }],
      meta: { station: { name: 'Test', distance: 1 } },
      retrievedAt: Date.now(),
    };

    const items = generateHourlyItems(mockHourly, mockDaily, 0, 24, true, false, mockTideData);
    const tideEvents = items.filter((i) => i.type === 'tide');

    expect(tideEvents.length).toBe(1);
    expect(tideEvents[0].type === 'tide' && tideEvents[0].tideType).toBe('high');
    expect(tideEvents[0].type === 'tide' && tideEvents[0].height).toBe(1.5);
  });

  it('populates windDirection from hourly.winddirection_10m and leaves it undefined when omitted', () => {
    const withWindDir = generateHourlyItems(
      { ...mockHourly, winddirection_10m: Array(24).fill(225) },
      mockDaily,
      0,
      2,
      true
    );
    const hourWithDir = withWindDir.find((i) => i.type === 'hour');
    expect(hourWithDir?.type === 'hour' && hourWithDir.windDirection).toBe(225);

    const withoutWindDir = generateHourlyItems(mockHourly, mockDaily, 0, 2, true);
    const hourWithoutDir = withoutWindDir.find((i) => i.type === 'hour');
    expect(hourWithoutDir?.type === 'hour' && hourWithoutDir.windDirection).toBeUndefined();
  });
});
