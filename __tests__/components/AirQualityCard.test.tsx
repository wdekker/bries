import React from 'react';
import { render } from '@testing-library/react-native';
import { AirQualityCard } from '../../components/AirQualityCard';
import { useWeatherStore } from '../../store/weatherStore';
import { mockWeatherData } from '../../__mocks__/mockData';

jest.mock('../../store/weatherStore');

describe('AirQualityCard', () => {
  it('renders European AQI, PM values, and active pollen chips', () => {
    (useWeatherStore as unknown as jest.Mock).mockImplementation((selector) => {
      const state = {
        showAirQuality: true,
        weatherData: mockWeatherData,
        language: 'en',
        airQualityData: {
          european_aqi: 18,
          pm2_5: 6.4,
          pm10: 11.2,
          pollen: {
            grass: 15,
            birch: 0,
            alder: null,
            mugwort: 0,
            ragweed: null,
            olive: null,
          },
        },
      };
      return selector(state);
    });

    const { getByText } = render(<AirQualityCard />);
    expect(getByText('Air Quality')).toBeTruthy();
    expect(getByText('18 • Good')).toBeTruthy();
    expect(getByText('6.4 µg/m³')).toBeTruthy();
    expect(getByText('11.2 µg/m³')).toBeTruthy();
    expect(getByText('Grass: 15')).toBeTruthy();
  });

  it('renders nothing when disabled', () => {
    (useWeatherStore as unknown as jest.Mock).mockImplementation((selector) => {
      const state = {
        showAirQuality: false,
        weatherData: mockWeatherData,
        language: 'en',
        airQualityData: {
          european_aqi: 25,
          pm2_5: 8,
          pm10: 14,
          pollen: { grass: 0, birch: 0, alder: 0, mugwort: 0, ragweed: 0, olive: 0 },
        },
      };
      return selector(state);
    });

    const { queryByTestId } = render(<AirQualityCard />);
    expect(queryByTestId('air-quality-card')).toBeNull();
  });
});
