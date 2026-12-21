import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useWeather } from '../../hooks/useWeather';
import { useWeatherStore } from '../../store/weatherStore';

describe('useWeather Hook', () => {
  beforeEach(() => {
    window.localStorage.clear();
    useWeatherStore.setState({
      weatherData: null,
      loading: true,
      error: null,
      isOffline: false,
      cityName: 'Locating...',
      locationState: null,
      savedCities: [],
      airQualityData: null,
    });

    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: {
        getCurrentPosition: vi.fn((success) =>
          success({ coords: { latitude: 52.52, longitude: 13.41 } })
        ),
      },
    });

    vi.stubGlobal(
      'fetch',
      vi.fn((input: string | URL | Request) => {
        const url = String(input);
        if (url.includes('bigdatacloud')) {
          return Promise.resolve({
            ok: true,
            json: () => Promise.resolve({ city: 'Berlin' }),
          });
        }
        if (url.includes('air-quality-api')) {
          return Promise.resolve({
            ok: true,
            json: () =>
              Promise.resolve({
                current: { european_aqi: 20, pm2_5: 5.5, pm10: 10.2 },
              }),
          });
        }
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              latitude: 52.52,
              longitude: 13.41,
              timezone: 'Europe/Berlin',
              timezone_abbreviation: 'CET',
              current_weather: {
                temperature: 15.5,
                weathercode: 1,
                windspeed: 10,
                is_day: 1,
                time: '2023-10-10T12:00',
              },
              daily: {
                temperature_2m_max: [20],
                temperature_2m_min: [10],
                time: ['2023-10-10'],
                weathercode: [1],
                sunrise: ['2023-10-10T06:00'],
                sunset: ['2023-10-10T18:00'],
              },
              hourly: {
                temperature_2m: [15],
                time: ['2023-10-10T12:00'],
                weathercode: [1],
                precipitation_probability: [0],
                windspeed_10m: [10],
                relativehumidity_2m: [50],
                uv_index: [2],
                apparent_temperature: [14],
                is_day: [1],
              },
            }),
        });
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('initializes and fetches weather data via browser geolocation', async () => {
    const { result, unmount } = renderHook(() => useWeather());

    expect(result.current.loading).toBe(true);

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.cityName).toBe('Berlin');
    expect(result.current.weatherData?.current_weather.temperature).toBe(15.5);

    unmount();
  });
});
