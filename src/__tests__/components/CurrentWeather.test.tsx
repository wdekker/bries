import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CurrentWeather } from '../../components/CurrentWeather';
import { mockWeatherData } from '../../test/mockData';
import { useWeatherStore } from '../../store/weatherStore';

describe('CurrentWeather Component', () => {
  beforeEach(() => {
    useWeatherStore.setState({
      weatherData: mockWeatherData,
      cityName: 'Berlin',
      lastFetchedTime: new Date('2023-10-10T12:00:00Z'),
      showMoonPhase: true,
      showTides: true,
      tideData: null,
      windUnit: 'km/h',
      selectedDate: null,
      language: 'en',
    });
  });

  it('renders current weather, compass wind direction, and secondary metrics', () => {
    render(<CurrentWeather />);

    expect(screen.getByText('Berlin')).toBeInTheDocument();
    expect(screen.getByText('16°')).toBeInTheDocument();
    expect(screen.getByText('Partly Cloudy')).toBeInTheDocument();
    expect(screen.getByText('10.2 km/h S')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument();
  });
});
