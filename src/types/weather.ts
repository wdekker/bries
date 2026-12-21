export interface WeatherData {
  latitude: number;
  longitude: number;
  timezone: string;
  timezone_abbreviation: string;
  current_weather: {
    temperature: number;
    windspeed: number;
    winddirection?: number;
    weathercode: number;
    is_day: number;
    time: string;
    is_historical?: boolean;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weathercode: number[];
    precipitation_probability: number[];
    windspeed_10m: number[];
    winddirection_10m?: number[];
    relativehumidity_2m: number[];
    uv_index: number[];
    apparent_temperature: number[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weathercode: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max?: number[];
    sunrise: string[];
    sunset: string[];
  };
}

export interface LocationState {
  lat: number;
  lon: number;
  city: string;
  isAutoLocation?: boolean;
}

export interface SavedCity {
  name: string;
  lat: number;
  lon: number;
}

export interface GeocodingResult {
  id?: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
}

export type TemperatureUnit = 'C' | 'F';

export type WindSpeedUnit = 'km/h' | 'mph' | 'm/s' | 'Knots' | 'Beaufort';

export interface TideExtreme {
  height: number;
  time: string;
  type: 'high' | 'low';
}

export interface TideData {
  extremes: TideExtreme[];
  meta: {
    station: {
      name: string;
      distance: number;
    };
  };
  retrievedAt: number;
}

export interface AirQualityData {
  european_aqi: number | null;
  pm2_5: number | null;
  pm10: number | null;
  pollen: {
    grass: number | null;
    birch: number | null;
    alder: number | null;
    mugwort: number | null;
    ragweed: number | null;
    olive: number | null;
  };
}
