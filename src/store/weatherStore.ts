import { create } from 'zustand';
import type {
  WeatherData,
  LocationState,
  SavedCity,
  GeocodingResult,
  TemperatureUnit,
  WindSpeedUnit,
  TideData,
  AirQualityData,
} from '../types/weather';
import { i18n } from '../utils/i18n';

interface WeatherState {
  weatherData: WeatherData | null;
  loading: boolean;
  error: string | null;
  isOffline: boolean;
  refreshing: boolean;
  cityName: string;
  lastFetchedTime: Date | null;
  locationState: LocationState | null;
  language: string;
  languagePreference: string;
  selectedDate: Date | null;

  isSearchExpanded: boolean;
  searchQuery: string;
  searchResults: GeocodingResult[];
  savedCities: SavedCity[];

  unit: TemperatureUnit;
  windUnit: WindSpeedUnit;
  showSunEvents: boolean;
  showMoonPhase: boolean;
  showTides: boolean;
  showAirQuality: boolean;
  stormglassApiKey: string;
  tideData: TideData | null;
  airQualityData: AirQualityData | null;
  showSettings: boolean;

  setWeatherData: (data: WeatherData | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setIsOffline: (isOffline: boolean) => void;
  setRefreshing: (refreshing: boolean) => void;
  setCityName: (name: string) => void;
  setLastFetchedTime: (time: Date | null) => void;
  setLocationState: (
    state: LocationState | null | ((prev: LocationState | null) => LocationState | null)
  ) => void;
  setLanguage: (lang: string) => void;
  setLanguagePreference: (pref: string) => void;
  setSelectedDate: (date: Date | null) => void;

  setIsSearchExpanded: (expanded: boolean) => void;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: GeocodingResult[]) => void;
  setSavedCities: (cities: SavedCity[]) => void;

  setUnit: (unit: TemperatureUnit) => void;
  setWindUnit: (unit: WindSpeedUnit) => void;
  setShowSunEvents: (show: boolean) => void;
  setShowMoonPhase: (show: boolean) => void;
  setShowTides: (show: boolean) => void;
  setShowAirQuality: (show: boolean) => void;
  setStormglassApiKey: (key: string) => void;
  setTideData: (data: TideData | null) => void;
  setAirQualityData: (data: AirQualityData | null) => void;
  setShowSettings: (show: boolean) => void;
}

export const useWeatherStore = create<WeatherState>((set) => ({
  weatherData: null,
  loading: true,
  error: null,
  isOffline: false,
  refreshing: false,
  cityName: 'Locating...',
  lastFetchedTime: null,
  locationState: null,
  language: i18n.locale,
  languagePreference: 'system',
  selectedDate: null,

  isSearchExpanded: false,
  searchQuery: '',
  searchResults: [],
  savedCities: [],

  unit: 'C',
  windUnit: 'km/h',
  showSunEvents: true,
  showMoonPhase: true,
  showTides: false,
  showAirQuality: true,
  stormglassApiKey: '',
  tideData: null,
  airQualityData: null,
  showSettings: false,

  setWeatherData: (weatherData) => set({ weatherData }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  setIsOffline: (isOffline) => set({ isOffline }),
  setRefreshing: (refreshing) => set({ refreshing }),
  setCityName: (cityName) => set({ cityName }),
  setLastFetchedTime: (lastFetchedTime) => set({ lastFetchedTime }),
  setLocationState: (updater) =>
    set((state) => ({
      locationState: typeof updater === 'function' ? updater(state.locationState) : updater,
    })),
  setLanguage: (language) => set({ language }),
  setLanguagePreference: (languagePreference) => set({ languagePreference }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),

  setIsSearchExpanded: (isSearchExpanded) => set({ isSearchExpanded }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSearchResults: (searchResults) => set({ searchResults }),
  setSavedCities: (savedCities) => set({ savedCities }),

  setUnit: (unit) => set({ unit }),
  setWindUnit: (windUnit) => set({ windUnit }),
  setShowSunEvents: (showSunEvents) => set({ showSunEvents }),
  setShowMoonPhase: (showMoonPhase) => set({ showMoonPhase }),
  setShowTides: (showTides) => set({ showTides }),
  setShowAirQuality: (showAirQuality) => set({ showAirQuality }),
  setStormglassApiKey: (stormglassApiKey) => set({ stormglassApiKey }),
  setTideData: (tideData) => set({ tideData }),
  setAirQualityData: (airQualityData) => set({ airQualityData }),
  setShowSettings: (showSettings) => set({ showSettings }),
}));
