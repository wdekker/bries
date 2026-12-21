import { useEffect, useRef, useCallback } from 'react';
import type {
  TemperatureUnit,
  WindSpeedUnit,
  TideData,
  SavedCity,
  AirQualityData,
  GeocodingResult,
} from '../types/weather';
import { i18n, initI18n, setLanguage } from '../utils/i18n';
import { storage } from '../utils/storage';
import { useWeatherStore } from '../store/weatherStore';

const CACHE_KEY = '@weather_cache';
const UNIT_KEY = '@weather_unit';
const WIND_UNIT_KEY = '@weather_wind_unit';
const SUN_EVENTS_KEY = '@weather_sun_events';
const MOON_PHASE_KEY = '@weather_moon_phase';
const SHOW_TIDES_KEY = '@weather_show_tides';
const TIDES_API_KEY = '@weather_tides_api_key';
const TIDES_CACHE_KEY = '@weather_tides_cache';
const SAVED_CITIES_KEY = '@weather_saved_cities';
const SHOW_AIR_QUALITY_KEY = '@weather_show_air_quality';

const getBrowserPosition = (options: PositionOptions): Promise<GeolocationPosition> =>
  new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation unavailable'));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, options);
  });

const getAccurateLocation = async (): Promise<{ latitude: number; longitude: number }> => {
  const steps: PositionOptions[] = [
    { enableHighAccuracy: true, timeout: 4000, maximumAge: 60_000 },
    { enableHighAccuracy: false, timeout: 3000, maximumAge: 300_000 },
  ];

  for (const step of steps) {
    try {
      const pos = await getBrowserPosition(step);
      return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    } catch (err) {
      if (step === steps[steps.length - 1]) {
        throw err;
      }
    }
  }
  throw new Error('Failed to get location');
};

export function useWeather() {
  const weatherData = useWeatherStore((s) => s.weatherData);
  const loading = useWeatherStore((s) => s.loading);
  const error = useWeatherStore((s) => s.error);
  const isOffline = useWeatherStore((s) => s.isOffline);
  const refreshing = useWeatherStore((s) => s.refreshing);
  const cityName = useWeatherStore((s) => s.cityName);
  const lastFetchedTime = useWeatherStore((s) => s.lastFetchedTime);
  const locationState = useWeatherStore((s) => s.locationState);
  const language = useWeatherStore((s) => s.language);
  const selectedDate = useWeatherStore((s) => s.selectedDate);

  const isSearchExpanded = useWeatherStore((s) => s.isSearchExpanded);
  const searchQuery = useWeatherStore((s) => s.searchQuery);
  const searchResults = useWeatherStore((s) => s.searchResults);
  const savedCities = useWeatherStore((s) => s.savedCities);

  const unit = useWeatherStore((s) => s.unit);
  const windUnit = useWeatherStore((s) => s.windUnit);
  const showSunEvents = useWeatherStore((s) => s.showSunEvents);
  const showMoonPhase = useWeatherStore((s) => s.showMoonPhase);
  const showTides = useWeatherStore((s) => s.showTides);
  const showAirQuality = useWeatherStore((s) => s.showAirQuality);
  const stormglassApiKey = useWeatherStore((s) => s.stormglassApiKey);
  const tideData = useWeatherStore((s) => s.tideData);
  const airQualityData = useWeatherStore((s) => s.airQualityData);
  const showSettings = useWeatherStore((s) => s.showSettings);

  const setWeatherData = useWeatherStore((s) => s.setWeatherData);
  const setLoading = useWeatherStore((s) => s.setLoading);
  const setError = useWeatherStore((s) => s.setError);
  const setIsOffline = useWeatherStore((s) => s.setIsOffline);
  const setRefreshing = useWeatherStore((s) => s.setRefreshing);
  const setCityName = useWeatherStore((s) => s.setCityName);
  const setLastFetchedTime = useWeatherStore((s) => s.setLastFetchedTime);
  const setLocationState = useWeatherStore((s) => s.setLocationState);
  const setLanguageState = useWeatherStore((s) => s.setLanguage);
  const setLanguagePreference = useWeatherStore((s) => s.setLanguagePreference);
  const setSelectedDate = useWeatherStore((s) => s.setSelectedDate);
  const setIsSearchExpanded = useWeatherStore((s) => s.setIsSearchExpanded);
  const setSearchQuery = useWeatherStore((s) => s.setSearchQuery);
  const setSearchResults = useWeatherStore((s) => s.setSearchResults);
  const setSavedCities = useWeatherStore((s) => s.setSavedCities);
  const setUnit = useWeatherStore((s) => s.setUnit);
  const setWindUnit = useWeatherStore((s) => s.setWindUnit);
  const setShowSunEvents = useWeatherStore((s) => s.setShowSunEvents);
  const setShowMoonPhase = useWeatherStore((s) => s.setShowMoonPhase);
  const setShowTides = useWeatherStore((s) => s.setShowTides);
  const setShowAirQuality = useWeatherStore((s) => s.setShowAirQuality);
  const setStormglassApiKey = useWeatherStore((s) => s.setStormglassApiKey);
  const setTideData = useWeatherStore((s) => s.setTideData);
  const setAirQualityData = useWeatherStore((s) => s.setAirQualityData);
  const setShowSettings = useWeatherStore((s) => s.setShowSettings);

  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const delayDebounceFn = setTimeout(async () => {
        try {
          const res = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`
          );
          const data = await res.json();
          setSearchResults(data.results || []);
        } catch (e) {
          console.log('Autocomplete failed', e);
        }
      }, 400);

      return () => clearTimeout(delayDebounceFn);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery, setSearchResults]);

  const fetchWeather = useCallback(
    async (
      lat: number,
      lon: number,
      city: string,
      overrideUnit?: TemperatureUnit,
      targetDate?: Date | null
    ) => {
      const seq = ++requestSeqRef.current;
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      abortControllerRef.current = controller;

      try {
        const currentState = useWeatherStore.getState();
        setError(null);
        const activeUnit = overrideUnit || currentState.unit;
        const unitParam = activeUnit === 'F' ? '&temperature_unit=fahrenheit' : '';
        const activeDate = targetDate !== undefined ? targetDate : currentState.selectedDate;

        const now = new Date();
        const isHistorical =
          activeDate && now.getTime() - activeDate.getTime() > 5 * 24 * 60 * 60 * 1000;

        let url = '';
        if (isHistorical && activeDate) {
          const startStr = activeDate.toISOString().split('T')[0];
          const endDate = new Date(activeDate);
          endDate.setDate(endDate.getDate() + 13);
          const endStr = endDate.toISOString().split('T')[0];

          url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&start_date=${startStr}&end_date=${endStr}&daily=weathercode,temperature_2m_max,temperature_2m_min,sunrise,sunset&hourly=temperature_2m,weathercode,windspeed_10m,winddirection_10m,relativehumidity_2m,apparent_temperature,is_day&timezone=auto${unitParam}`;
        } else {
          url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&hourly=temperature_2m,weathercode,precipitation_probability,windspeed_10m,winddirection_10m,relativehumidity_2m,uv_index,apparent_temperature,is_day&timezone=auto&forecast_days=14${unitParam}`;
        }

        const res = await fetch(url, { cache: 'no-store', signal: controller?.signal });
        if (seq !== requestSeqRef.current) return;
        if (!res.ok) throw new Error('Network response was not ok');
        const data = await res.json();
        if (seq !== requestSeqRef.current) return;

        if (isHistorical && activeDate) {
          const startStr = activeDate.toISOString().split('T')[0];
          const targetTimeStr = startStr + 'T12:00';
          let hourIndex = data.hourly.time.indexOf(targetTimeStr);
          if (hourIndex === -1) hourIndex = 12;

          data.current_weather = {
            temperature: data.hourly.temperature_2m[hourIndex],
            windspeed: data.hourly.windspeed_10m[hourIndex],
            winddirection: data.hourly.winddirection_10m?.[hourIndex],
            weathercode: data.hourly.weathercode[hourIndex],
            is_day: data.hourly.is_day[hourIndex],
            time: data.hourly.time[hourIndex],
            is_historical: true,
          };

          data.hourly.precipitation_probability = new Array(data.hourly.time.length).fill(0);
          data.hourly.uv_index = new Array(data.hourly.time.length).fill(0);
        }

        setWeatherData(data);
        setLastFetchedTime(new Date());
        setCityName(city);
        setLocationState((prev) => ({
          lat,
          lon,
          city,
          isAutoLocation: prev ? prev.isAutoLocation : false,
        }));
        setLoading(false);
        setIsOffline(false);

        try {
          const savedShowTidesStr = storage.getItem(SHOW_TIDES_KEY);
          const shouldShowTides =
            savedShowTidesStr !== null
              ? JSON.parse(savedShowTidesStr)
              : useWeatherStore.getState().showTides;
          const savedApiKey = storage.getItem(TIDES_API_KEY);
          const apiKey = savedApiKey !== null ? savedApiKey : useWeatherStore.getState().stormglassApiKey;

          if (shouldShowTides && apiKey) {
            const tideCacheStr = storage.getItem(TIDES_CACHE_KEY);
            const tideCache = tideCacheStr ? JSON.parse(tideCacheStr) : null;

            const nowMs = Date.now();
            if (
              tideCache &&
              nowMs - tideCache.retrievedAt < 24 * 60 * 60 * 1000 &&
              Math.abs(tideCache.lat - lat) < 0.1 &&
              Math.abs(tideCache.lon - lon) < 0.1
            ) {
              if (seq === requestSeqRef.current) setTideData(tideCache.data);
            } else {
              const start = new Date();
              start.setHours(0, 0, 0, 0);
              const end = new Date(start);
              end.setDate(end.getDate() + 14);

              const tideRes = await fetch(
                `https://api.stormglass.io/v2/tide/extremes/point?lat=${lat}&lng=${lon}&start=${start.toISOString()}&end=${end.toISOString()}`,
                {
                  headers: { Authorization: apiKey },
                  signal: controller?.signal,
                }
              );
              if (seq !== requestSeqRef.current) return;
              if (tideRes.ok) {
                const tData = await tideRes.json();
                const formattedTideData: TideData = {
                  extremes: tData.data,
                  meta: tData.meta,
                  retrievedAt: nowMs,
                };
                if (seq === requestSeqRef.current) setTideData(formattedTideData);
                storage.setItem(
                  TIDES_CACHE_KEY,
                  JSON.stringify({ data: formattedTideData, lat, lon, retrievedAt: nowMs })
                );
              } else if (tideCache && seq === requestSeqRef.current) {
                setTideData(tideCache.data);
              }
            }
          } else if (seq === requestSeqRef.current) {
            setTideData(null);
          }
        } catch (err) {
          if ((err as Error)?.name !== 'AbortError') {
            console.log('Failed to fetch or load tide data', err);
          }
        }

        if (!isHistorical && useWeatherStore.getState().showAirQuality) {
          try {
            const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi,pm2_5,pm10,grass_pollen,birch_pollen,alder_pollen,mugwort_pollen,ragweed_pollen,olive_pollen&timezone=auto`;
            const aqRes = await fetch(aqUrl, { cache: 'no-store', signal: controller?.signal });
            if (seq === requestSeqRef.current && aqRes.ok) {
              const aqJson = await aqRes.json();
              const cur = aqJson?.current;
              if (cur && seq === requestSeqRef.current) {
                const formattedAq: AirQualityData = {
                  european_aqi: cur.european_aqi ?? null,
                  pm2_5: cur.pm2_5 ?? null,
                  pm10: cur.pm10 ?? null,
                  pollen: {
                    grass: cur.grass_pollen ?? null,
                    birch: cur.birch_pollen ?? null,
                    alder: cur.alder_pollen ?? null,
                    mugwort: cur.mugwort_pollen ?? null,
                    ragweed: cur.ragweed_pollen ?? null,
                    olive: cur.olive_pollen ?? null,
                  },
                };
                setAirQualityData(formattedAq);
              }
            }
          } catch (err) {
            if ((err as Error)?.name !== 'AbortError') {
              setAirQualityData(null);
            }
          }
        } else if (seq === requestSeqRef.current) {
          setAirQualityData(null);
        }

        if (!isHistorical) {
          storage.setItem(
            CACHE_KEY,
            JSON.stringify({ data, city, lat, lon, unit: activeUnit, time: now.toISOString() })
          );
        }
      } catch (err: unknown) {
        if ((err as Error)?.name === 'AbortError' || seq !== requestSeqRef.current) return;
        console.error('Error fetching weather:', err);
        try {
          const cachedStr = storage.getItem(CACHE_KEY);
          if (cachedStr) {
            const cached = JSON.parse(cachedStr);
            const activeUnit = overrideUnit || useWeatherStore.getState().unit;
            if (!cached.unit || cached.unit === activeUnit) {
              setWeatherData(cached.data);
              setCityName(cached.city);
              setLocationState({
                lat: cached.lat,
                lon: cached.lon,
                city: cached.city,
                isAutoLocation: false,
              });
              setLastFetchedTime(new Date(cached.time));
              setIsOffline(true);
              setError(null);
            } else {
              setError('Unable to fetch weather data. Please check your connection.');
            }
          } else {
            setError('Unable to fetch weather data. Please check your connection.');
          }
        } catch {
          setError('Unable to fetch weather data. Please check your connection.');
        }
        setLoading(false);
      }
    },
    [
      setAirQualityData,
      setCityName,
      setError,
      setIsOffline,
      setLastFetchedTime,
      setLoading,
      setLocationState,
      setTideData,
      setWeatherData,
    ]
  );

  const handleSelectCity = async (city: GeocodingResult) => {
    setIsSearchExpanded(false);
    setSearchQuery('');
    setSearchResults([]);
    setLoading(true);
    setLocationState({ lat: city.latitude, lon: city.longitude, city: city.name, isAutoLocation: false });
    await fetchWeather(city.latitude, city.longitude, city.name);
  };

  const handleSelectSavedCity = async (city: SavedCity) => {
    setIsSearchExpanded(false);
    setSearchQuery('');
    setSearchResults([]);
    setLoading(true);
    setLocationState({ lat: city.lat, lon: city.lon, city: city.name, isAutoLocation: false });
    await fetchWeather(city.lat, city.lon, city.name);
  };

  const isSameCity = (
    a: { name: string; lat: number; lon: number },
    b: { name: string; lat: number; lon: number }
  ) =>
    a.name.toLowerCase() === b.name.toLowerCase() ||
    (Math.abs(a.lat - b.lat) < 0.05 && Math.abs(a.lon - b.lon) < 0.05);

  const isCurrentCitySaved = Boolean(
    locationState &&
      savedCities.some((c) =>
        isSameCity(c, { name: locationState.city, lat: locationState.lat, lon: locationState.lon })
      )
  );

  const toggleSaveCurrentCity = () => {
    if (!locationState) return;
    const target: SavedCity = {
      name: locationState.city,
      lat: locationState.lat,
      lon: locationState.lon,
    };
    const exists = savedCities.some((c) => isSameCity(c, target));
    const next = exists
      ? savedCities.filter((c) => !isSameCity(c, target))
      : [target, ...savedCities].slice(0, 10);
    setSavedCities(next);
    storage.setItem(SAVED_CITIES_KEY, JSON.stringify(next));
  };

  const removeSavedCity = (city: SavedCity) => {
    const next = savedCities.filter((c) => !isSameCity(c, city));
    setSavedCities(next);
    storage.setItem(SAVED_CITIES_KEY, JSON.stringify(next));
  };

  const handleCurrentLocation = async () => {
    setLoading(true);
    setIsSearchExpanded(false);
    setSearchQuery('');
    setSearchResults([]);
    try {
      const { latitude: lat, longitude: lon } = await getAccurateLocation();
      let city = 'Local Weather';
      try {
        const res = await fetch(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
        );
        const data = await res.json();
        city = data.city || data.locality || 'Local Weather';
      } catch {
        // Keep fallback name
      }
      setLocationState({ lat, lon, city, isAutoLocation: true });
      await fetchWeather(lat, lon, city);
    } catch {
      window.alert('Location permission denied or unavailable. Please allow location access.');
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    if (!locationState) return;
    setRefreshing(true);
    await fetchWeather(locationState.lat, locationState.lon, locationState.city);
    setRefreshing(false);
  };

  const toggleUnit = async (newUnit: TemperatureUnit) => {
    setUnit(newUnit);
    setShowSettings(false);
    storage.setItem(UNIT_KEY, newUnit);

    if (locationState) {
      setLoading(true);
      await fetchWeather(locationState.lat, locationState.lon, locationState.city, newUnit);
    }
  };

  const toggleWindUnit = (newUnit: WindSpeedUnit) => {
    setWindUnit(newUnit);
    setShowSettings(false);
    storage.setItem(WIND_UNIT_KEY, newUnit);
  };

  const toggleSunEvents = (value: boolean) => {
    setShowSunEvents(value);
    storage.setItem(SUN_EVENTS_KEY, JSON.stringify(value));
  };

  const toggleMoonPhase = (value: boolean) => {
    setShowMoonPhase(value);
    storage.setItem(MOON_PHASE_KEY, JSON.stringify(value));
  };

  const toggleShowTides = (value: boolean) => {
    setShowTides(value);
    storage.setItem(SHOW_TIDES_KEY, JSON.stringify(value));
    if (value && stormglassApiKey && locationState) {
      fetchWeather(locationState.lat, locationState.lon, locationState.city);
    }
  };

  const toggleShowAirQuality = (value: boolean) => {
    setShowAirQuality(value);
    storage.setItem(SHOW_AIR_QUALITY_KEY, JSON.stringify(value));
    if (value && locationState && !selectedDate) {
      fetchWeather(locationState.lat, locationState.lon, locationState.city);
    } else if (!value) {
      setAirQualityData(null);
    }
  };

  const saveTideApiKey = (value: string) => {
    setStormglassApiKey(value);
    storage.setItem(TIDES_API_KEY, value);
    if (showTides && value && locationState) {
      fetchWeather(locationState.lat, locationState.lon, locationState.city);
    }
  };

  const changeLanguage = (lang: string) => {
    setLanguage(lang);
    setLanguagePreference(lang);
    setLanguageState(i18n.locale);
  };

  useEffect(() => {
    const initData = async () => {
      const pref = initI18n();
      setLanguagePreference(pref);
      setLanguageState(i18n.locale);
      let loadedUnit: TemperatureUnit = 'C';
      try {
        const savedUnit = storage.getItem(UNIT_KEY);
        if (savedUnit === 'F') {
          loadedUnit = 'F';
          setUnit('F');
        }

        const savedWindUnit = storage.getItem(WIND_UNIT_KEY);
        if (
          savedWindUnit &&
          (savedWindUnit === 'km/h' ||
            savedWindUnit === 'mph' ||
            savedWindUnit === 'm/s' ||
            savedWindUnit === 'Beaufort' ||
            savedWindUnit === 'Knots')
        ) {
          setWindUnit(savedWindUnit as WindSpeedUnit);
        }

        const savedSunEvents = storage.getItem(SUN_EVENTS_KEY);
        if (savedSunEvents !== null) setShowSunEvents(JSON.parse(savedSunEvents));

        const savedMoonPhase = storage.getItem(MOON_PHASE_KEY);
        if (savedMoonPhase !== null) setShowMoonPhase(JSON.parse(savedMoonPhase));

        const savedShowTides = storage.getItem(SHOW_TIDES_KEY);
        if (savedShowTides !== null) setShowTides(JSON.parse(savedShowTides));

        const savedApiKey = storage.getItem(TIDES_API_KEY);
        if (savedApiKey !== null) setStormglassApiKey(savedApiKey);

        const tideCacheStr = storage.getItem(TIDES_CACHE_KEY);
        if (tideCacheStr) setTideData(JSON.parse(tideCacheStr).data);

        const savedAirQuality = storage.getItem(SHOW_AIR_QUALITY_KEY);
        if (savedAirQuality !== null) setShowAirQuality(JSON.parse(savedAirQuality));

        const savedCitiesStr = storage.getItem(SAVED_CITIES_KEY);
        if (savedCitiesStr) {
          const parsed = JSON.parse(savedCitiesStr);
          if (Array.isArray(parsed)) setSavedCities(parsed);
        }

        const cachedStr = storage.getItem(CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          if (!cached.unit || cached.unit === loadedUnit) {
            setWeatherData(cached.data);
            setCityName(cached.city);
            setLocationState({
              lat: cached.lat,
              lon: cached.lon,
              city: cached.city,
              isAutoLocation: false,
            });
            setLastFetchedTime(new Date(cached.time));
            setLoading(false);
          }
        }
      } catch (e) {
        console.log('Failed to read cache', e);
      }

      let lat: number | null = null;
      let lon: number | null = null;
      let city = 'Unknown Location';

      try {
        const coords = await getAccurateLocation();
        lat = coords.latitude;
        lon = coords.longitude;
        try {
          const res = await fetch(
            `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`
          );
          const data = await res.json();
          city = data.city || data.locality || 'Local Weather';
        } catch {
          city = 'Local Weather';
        }
      } catch {
        try {
          const ipRes = await fetch('https://ipapi.co/json/');
          const ipData = await ipRes.json();
          if (typeof ipData.latitude === 'number' && typeof ipData.longitude === 'number') {
            lat = ipData.latitude;
            lon = ipData.longitude;
            city = ipData.city || 'Network Location';
          } else {
            throw new Error('Invalid IP location');
          }
        } catch {
          lat = 51.5074;
          lon = -0.1278;
          city = 'London (Fallback)';
        }
      }

      setLocationState((prev) => prev || { lat: lat!, lon: lon!, city, isAutoLocation: true });
      await fetchWeather(lat!, lon!, city, loadedUnit);
    };

    initData();
    // Run initialization once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!locationState || selectedDate) return;

    const intervalId = window.setInterval(() => {
      fetchWeather(locationState.lat, locationState.lon, locationState.city);
    }, 900_000);

    const handleVisibilityChange = async () => {
      if (document.visibilityState !== 'visible') return;
      if (useWeatherStore.getState().selectedDate) return;
      if (locationState.isAutoLocation) {
        try {
          const { latitude: lat, longitude: lon } = await getAccurateLocation();
          fetchWeather(lat, lon, locationState.city);
        } catch {
          fetchWeather(locationState.lat, locationState.lon, locationState.city);
        }
      } else {
        fetchWeather(locationState.lat, locationState.lon, locationState.city);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [locationState, unit, selectedDate, fetchWeather]);

  return {
    weatherData,
    loading,
    error,
    isOffline,
    refreshing,
    cityName,
    lastFetchedTime,
    isSearchExpanded,
    setIsSearchExpanded,
    searchQuery,
    setSearchQuery,
    searchResults,
    setSearchResults,
    savedCities,
    isCurrentCitySaved,
    toggleSaveCurrentCity,
    removeSavedCity,
    handleSelectSavedCity,
    unit,
    windUnit,
    showSunEvents,
    showMoonPhase,
    showSettings,
    setShowSettings,
    handleSelectCity,
    handleCurrentLocation,
    onRefresh,
    toggleUnit,
    toggleWindUnit,
    toggleSunEvents,
    toggleMoonPhase,
    showTides,
    toggleShowTides,
    showAirQuality,
    toggleShowAirQuality,
    airQualityData,
    stormglassApiKey,
    saveTideApiKey,
    tideData,
    language,
    changeLanguage,
    selectedDate,
    setSelectedDate: async (date: Date | null) => {
      setSelectedDate(date);
      setLoading(true);
      if (locationState) {
        await fetchWeather(locationState.lat, locationState.lon, locationState.city, unit, date);
      }
    },
  };
}
