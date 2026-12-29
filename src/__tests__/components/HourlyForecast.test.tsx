import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HourlyForecast } from '../../components/HourlyForecast';
import { mockWeatherData } from '../../test/mockData';
import { useWeatherStore } from '../../store/weatherStore';

describe('HourlyForecast Component', () => {
  beforeEach(() => {
    useWeatherStore.setState({
      weatherData: mockWeatherData,
      showSunEvents: false,
      tideData: null,
      windUnit: 'km/h',
      language: 'en',
    });
  });

  it('shows compass wind direction in expanded forecast details', () => {
    render(<HourlyForecast />);

    fireEvent.click(screen.getByRole('button', { name: 'More Details' }));

    expect(screen.getAllByText('10.2 km/h S').length).toBeGreaterThan(0);
  });
});
