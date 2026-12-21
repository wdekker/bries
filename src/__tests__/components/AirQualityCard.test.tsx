import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AirQualityCard } from '../../components/AirQualityCard';
import { useWeatherStore } from '../../store/weatherStore';
import { mockWeatherData } from '../../test/mockData';

describe('AirQualityCard', () => {
  it('renders European AQI, PM values, and active pollen chips', () => {
    useWeatherStore.setState({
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
    });

    render(<AirQualityCard />);
    expect(screen.getByText('Air Quality')).toBeInTheDocument();
    expect(screen.getByText('18 • Good')).toBeInTheDocument();
    expect(screen.getByText('6.4 µg/m³')).toBeInTheDocument();
    expect(screen.getByText('11.2 µg/m³')).toBeInTheDocument();
    expect(screen.getByText('Grass: 15')).toBeInTheDocument();
  });

  it('renders nothing when disabled', () => {
    useWeatherStore.setState({
      showAirQuality: false,
      weatherData: mockWeatherData,
      language: 'en',
      airQualityData: {
        european_aqi: 25,
        pm2_5: 8,
        pm10: 14,
        pollen: { grass: 0, birch: 0, alder: 0, mugwort: 0, ragweed: 0, olive: 0 },
      },
    });

    render(<AirQualityCard />);
    expect(screen.queryByTestId('air-quality-card')).not.toBeInTheDocument();
  });
});
