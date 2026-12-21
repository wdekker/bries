import type { WeatherData } from '../types/weather';

export const mockWeatherData: WeatherData = {
  latitude: 52.52,
  longitude: 13.41,
  timezone: 'Europe/Berlin',
  timezone_abbreviation: 'CET',
  current_weather: {
    temperature: 15.5,
    windspeed: 10.2,
    winddirection: 180,
    weathercode: 1,
    time: '2023-10-10T12:00',
    is_day: 1,
  },
  hourly: {
    time: Array(24).fill('2023-10-10T12:00'),
    temperature_2m: Array(24).fill(15.5),
    weathercode: Array(24).fill(1),
    precipitation_probability: Array(24).fill(0),
    windspeed_10m: Array(24).fill(10.2),
    winddirection_10m: Array(24).fill(180),
    relativehumidity_2m: Array(24).fill(50),
    uv_index: Array(24).fill(5),
    apparent_temperature: Array(24).fill(15.0),
    is_day: Array(24).fill(1),
  },
  daily: {
    time: Array(14).fill('2023-10-10'),
    weathercode: Array(14).fill(1),
    temperature_2m_max: Array(14).fill(20.0),
    temperature_2m_min: Array(14).fill(10.0),
    precipitation_probability_max: Array(14).fill(15),
    sunrise: Array(14).fill('2023-10-10T06:00'),
    sunset: Array(14).fill('2023-10-10T18:00'),
  },
};
