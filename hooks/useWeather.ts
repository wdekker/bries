import { useEffect, useRef, useCallback } from 'react';
import { Platform, AppState, AppStateStatus } from 'react-native';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { TemperatureUnit, WindSpeedUnit, TideData, SavedCity, AirQualityData } from '../types/weather';
import { i18n, initI18n, setLanguage } from '../utils/i18n';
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

const getAccurateLocation = async (): Promise<Location.LocationObject> => {
  const steps = [
    { accuracy: Location.Accuracy.Highest, timeout: 4000 },
    { accuracy: Location.Accuracy.High, timeout: 3000 },
    { accuracy: Location.Accuracy.Balanced, timeout: 3000 }
  ];

  for (const step of steps) {
    let timerId: ReturnType<typeof setTimeout> | undefined;
    try {
      const locationPromise = Location.getCurrentPositionAsync({ accuracy: step.accuracy });
      const timeoutPromise = new Promise<never>((_, reject) => {
        timerId = setTimeout(() => reject(new Error('Location timeout')), step.timeout);
      });
      return await Promise.race([locationPromise, timeoutPromise]) as Location.LocationObject;
    } catch (error) {
      if (step === steps[steps.length - 1]) {
        throw error;
      }
    } finally {
      if (timerId !== undefined) clearTimeout(timerId);
    }
  }
  throw new Error('Failed to get location');
};

export function useWeather() {
  const weatherData = useWeatherStore(state => state.weatherData);
  const loading = useWeatherStore(state => state.loading);
  const error = useWeatherStore(state => state.error);
  const isOffline = useWeatherStore(state => state.isOffline);
  const refreshing = useWeatherStore(state => state.refreshing);
  const cityName = useWeatherStore(state => state.cityName);
  const lastFetchedTime = useWeatherStore(state => state.lastFetchedTime);
  const locationState = useWeatherStore(state => state.locationState);
  const language = useWeatherStore(state => state.language);
  const selectedDate = useWeatherStore(state => state.selectedDate);

  const isSearchExpanded = useWeatherStore(state => state.isSearchExpanded);
  const searchQuery = useWeatherStore(state => state.searchQuery);
  const searchResults = useWeatherStore(state => state.searchResults);
  const savedCities = useWeatherStore(state => state.savedCities);

  const unit = useWeatherStore(state => state.unit);
  const windUnit = useWeatherStore(state => state.windUnit);
  const showSunEvents = useWeatherStore(state => state.showSunEvents);
  const showMoonPhase = useWeatherStore(state => state.showMoonPhase);
  const showTides = useWeatherStore(state => state.showTides);
  const showAirQuality = useWeatherStore(state => state.showAirQuality);
  const stormglassApiKey = useWeatherStore(state => state.stormglassApiKey);
  const tideData = useWeatherStore(state => state.tideData);
  const airQualityData = useWeatherStore(state => state.airQualityData);
  const showSettings = useWeatherStore(state => state.showSettings);

  const setWeatherData = useWeatherStore(state => state.setWeatherData);
  const setLoading = useWeatherStore(state => state.setLoading);
  const setError = useWeatherStore(state => state.setError);
  const setIsOffline = useWeatherStore(state => state.setIsOffline);
  const setRefreshing = useWeatherStore(state => state.setRefreshing);
  const setCityName = useWeatherStore(state => state.setCityName);
  const setLastFetchedTime = useWeatherStore(state => state.setLastFetchedTime);
  const setLocationState = useWeatherStore(state => state.setLocationState);
  const setLanguageState = useWeatherStore(state => state.setLanguage);
  const setLanguagePreference = useWeatherStore(state => state.setLanguagePreference);
  const setSelectedDate = useWeatherStore(state => state.setSelectedDate);
  const setIsSearchExpanded = useWeatherStore(state => state.setIsSearchExpanded);
  const setSearchQuery = useWeatherStore(state => state.setSearchQuery);
  const setSearchResults = useWeatherStore(state => state.setSearchResults);
  const setSavedCities = useWeatherStore(state => state.setSavedCities);
  const setUnit = useWeatherStore(state => state.setUnit);
  const setWindUnit = useWeatherStore(state => state.setWindUnit);
  const setShowSunEvents = useWeatherStore(state => state.setShowSunEvents);
  const setShowMoonPhase = useWeatherStore(state => state.setShowMoonPhase);
  const setShowTides = useWeatherStore(state => state.setShowTides);
  const setShowAirQuality = useWeatherStore(state => state.setShowAirQuality);
  const setStormglassApiKey = useWeatherStore(state => state.setStormglassApiKey);
  const setTideData = useWeatherStore(state => state.setTideData);
  const setAirQualityData = useWeatherStore(state => state.setAirQualityData);
  const setShowSettings = useWeatherStore(state => state.setShowSettings);

  const requestSeqRef = useRef(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const delayDebounceFn = setTimeout(async () => {
        try {
          const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(searchQuery)}&count=5&language=en&format=json`);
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
  }, [searchQuery]);

  const fetchWeather = useCallback(async (lat: number, lon: number, city: string, overrideUnit?: TemperatureUnit, targetDate?: Date | null) => {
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
      // Consider historical if the date is more than 5 days in the past (Open-Meteo forecast handles up to ~5 days past, archive handles further back)
      const isHistorical = activeDate && (now.getTime() - activeDate.getTime() > 5 * 24 * 60 * 60 * 1000);
      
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
        const targetTimeStr = startStr + "T12:00";
        let hourIndex = data.hourly.time.indexOf(targetTimeStr);
        if (hourIndex === -1) hourIndex = 12;

        data.current_weather = {
          temperature: data.hourly.temperature_2m[hourIndex],
          windspeed: data.hourly.windspeed_10m[hourIndex],
          winddirection: data.hourly.winddirection_10m?.[hourIndex],
          weathercode: data.hourly.weathercode[hourIndex],
          is_day: data.hourly.is_day[hourIndex],
          time: data.hourly.time[hourIndex],
          is_historical: true
        };
        
        // Patch missing arrays for UI
        data.hourly.precipitation_probability = new Array(data.hourly.time.length).fill(0);
        data.hourly.uv_index = new Array(data.hourly.time.length).fill(0);
      }
      
      setWeatherData(data);
      setLastFetchedTime(new Date());
      setCityName(city);
      setLocationState(prev => ({ lat, lon, city, isAutoLocation: prev ? prev.isAutoLocation : false }));
      setLoading(false);
      setIsOffline(false);

      try {
        const savedShowTidesStr = await AsyncStorage.getItem(SHOW_TIDES_KEY);
        const shouldShowTides = savedShowTidesStr !== null ? JSON.parse(savedShowTidesStr) : useWeatherStore.getState().showTides;
        const savedApiKey = await AsyncStorage.getItem(TIDES_API_KEY);
        const apiKey = savedApiKey !== null ? savedApiKey : useWeatherStore.getState().stormglassApiKey;

        if (shouldShowTides && apiKey) {
          const tideCacheStr = await AsyncStorage.getItem(TIDES_CACHE_KEY);
          let tideCache: any = null;
          if (tideCacheStr) tideCache = JSON.parse(tideCacheStr);

          const nowMs = Date.now();
          if (tideCache && (nowMs - tideCache.retrievedAt < 24 * 60 * 60 * 1000) && Math.abs(tideCache.lat - lat) < 0.1 && Math.abs(tideCache.lon - lon) < 0.1) {
            if (seq === requestSeqRef.current) setTideData(tideCache.data);
          } else {
             const start = new Date();
             start.setHours(0, 0, 0, 0);
             const end = new Date(start);
             end.setDate(end.getDate() + 14);
             
             const startStr = start.toISOString();
             const endStr = end.toISOString();

             const tideRes = await fetch(`https://api.stormglass.io/v2/tide/extremes/point?lat=${lat}&lng=${lon}&start=${startStr}&end=${endStr}`, {
               headers: { 'Authorization': apiKey },
               signal: controller?.signal
             });
             if (seq !== requestSeqRef.current) return;
             if (tideRes.ok) {
               const tData = await tideRes.json();
               const formattedTideData: TideData = {
                 extremes: tData.data,
                 meta: tData.meta,
                 retrievedAt: nowMs
               };
               if (seq === requestSeqRef.current) setTideData(formattedTideData);
               await AsyncStorage.setItem(TIDES_CACHE_KEY, JSON.stringify({
                 data: formattedTideData,
                 lat,
                 lon,
                 retrievedAt: nowMs
               }));
             } else {
               if (tideCache && seq === requestSeqRef.current) setTideData(tideCache.data);
             }
          }
        } else {
          if (seq === requestSeqRef.current) setTideData(null);
        }
      } catch (err) {
        if ((err as any)?.name !== 'AbortError') {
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
          if ((err as any)?.name !== 'AbortError') {
            setAirQualityData(null);
          }
        }
      } else if (seq === requestSeqRef.current) {
        setAirQualityData(null);
      }

      if (!isHistorical) {
        try {
          await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
            data, city, lat, lon, unit: activeUnit, time: now.toISOString()
          }));
        } catch (e) {
          console.log('Failed to save cache', e);
        }
      }
    } catch (err: any) {
      if (err?.name === 'AbortError' || seq !== requestSeqRef.current) return;
      console.error('Error fetching weather:', err);
      // Fallback logic
      try {
        try {
          const savedAirQuality = await AsyncStorage.getItem(SHOW_AIR_QUALITY_KEY);
          if (savedAirQuality !== null) setShowAirQuality(JSON.parse(savedAirQuality));
        } catch {}

        try {
          const savedCitiesStr = await AsyncStorage.getItem(SAVED_CITIES_KEY);
          if (savedCitiesStr) {
            const parsed = JSON.parse(savedCitiesStr);
            if (Array.isArray(parsed)) setSavedCities(parsed);
          }
        } catch {}

        const cachedStr = await AsyncStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          const activeUnit = overrideUnit || useWeatherStore.getState().unit;
          if (!cached.unit || cached.unit === activeUnit) {
            setWeatherData(cached.data);
            setCityName(cached.city);
            setLocationState({ lat: cached.lat, lon: cached.lon, city: cached.city, isAutoLocation: false });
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
  }, [setAirQualityData, setCityName, setError, setIsOffline, setLastFetchedTime, setLoading, setLocationState, setTideData, setWeatherData]);

  const handleSelectCity = async (city: any) => {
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

  const isSameCity = (a: { name: string; lat: number; lon: number }, b: { name: string; lat: number; lon: number }) =>
    a.name.toLowerCase() === b.name.toLowerCase() || (Math.abs(a.lat - b.lat) < 0.05 && Math.abs(a.lon - b.lon) < 0.05);

  const isCurrentCitySaved = Boolean(
    locationState && savedCities.some(c => isSameCity(c, { name: locationState.city, lat: locationState.lat, lon: locationState.lon }))
  );

  const toggleSaveCurrentCity = async () => {
    if (!locationState) return;
    const target: SavedCity = { name: locationState.city, lat: locationState.lat, lon: locationState.lon };
    const exists = savedCities.some(c => isSameCity(c, target));
    const next = exists
      ? savedCities.filter(c => !isSameCity(c, target))
      : [target, ...savedCities].slice(0, 10);
    setSavedCities(next);
    try {
      await AsyncStorage.setItem(SAVED_CITIES_KEY, JSON.stringify(next));
    } catch {}
  };

  const removeSavedCity = async (city: SavedCity) => {
    const next = savedCities.filter(c => !isSameCity(c, city));
    setSavedCities(next);
    try {
      await AsyncStorage.setItem(SAVED_CITIES_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleCurrentLocation = async () => {
    setLoading(true);
    setIsSearchExpanded(false);
    setSearchQuery('');
    setSearchResults([]);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let location = await getAccurateLocation();
        const lat = location.coords.latitude;
        const lon = location.coords.longitude;
        let city = 'Local Weather';
        
        if (Platform.OS === 'web') {
          const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
          const data = await res.json();
          city = data.city || data.locality || 'Local Weather';
        } else {
          let reverseGeocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
          if (reverseGeocode.length > 0) {
            city = reverseGeocode[0].city || reverseGeocode[0].region || 'Local Weather';
          }
        }
        setLocationState({ lat, lon, city, isAutoLocation: true });
        await fetchWeather(lat, lon, city);
      } else {
        alert("Location permission denied. Please allow location access.");
        setLoading(false);
      }
    } catch (e) {
      alert("Failed to get your current location.");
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
    try {
      await AsyncStorage.setItem(UNIT_KEY, newUnit);
    } catch (e) {}

    if (locationState) {
      setLoading(true);
      await fetchWeather(locationState.lat, locationState.lon, locationState.city, newUnit);
    }
  };

  const toggleWindUnit = async (newUnit: WindSpeedUnit) => {
    setWindUnit(newUnit);
    setShowSettings(false);
    try {
      await AsyncStorage.setItem(WIND_UNIT_KEY, newUnit);
    } catch (e) {}
  };

  const toggleSunEvents = async (value: boolean) => {
    setShowSunEvents(value);
    try {
      await AsyncStorage.setItem(SUN_EVENTS_KEY, JSON.stringify(value));
    } catch (e) {}
  };

  const toggleMoonPhase = async (value: boolean) => {
    setShowMoonPhase(value);
    try {
      await AsyncStorage.setItem(MOON_PHASE_KEY, JSON.stringify(value));
    } catch (e) {}
  };

  const toggleShowTides = async (value: boolean) => {
    setShowTides(value);
    try {
      await AsyncStorage.setItem(SHOW_TIDES_KEY, JSON.stringify(value));
      if (value && stormglassApiKey && locationState) {
        fetchWeather(locationState.lat, locationState.lon, locationState.city);
      }
    } catch (e) {}
  };

  const toggleShowAirQuality = async (value: boolean) => {
    setShowAirQuality(value);
    try {
      await AsyncStorage.setItem(SHOW_AIR_QUALITY_KEY, JSON.stringify(value));
      if (value && locationState && !selectedDate) {
        fetchWeather(locationState.lat, locationState.lon, locationState.city);
      } else if (!value) {
        setAirQualityData(null);
      }
    } catch {}
  };

  const saveTideApiKey = async (value: string) => {
    setStormglassApiKey(value);
    try {
      await AsyncStorage.setItem(TIDES_API_KEY, value);
      if (showTides && value && locationState) {
        fetchWeather(locationState.lat, locationState.lon, locationState.city);
      }
    } catch (e) {}
  };

  const changeLanguage = async (lang: string) => {
    await setLanguage(lang);
    setLanguagePreference(lang);
    setLanguageState(i18n.locale);
  };

  useEffect(() => {
    const initData = async () => {
      const pref = await initI18n();
      setLanguagePreference(pref);
      setLanguageState(i18n.locale);
      let loadedUnit: TemperatureUnit = 'C';
      try {
        const savedUnit = await AsyncStorage.getItem(UNIT_KEY);
        if (savedUnit === 'F') {
          loadedUnit = 'F';
          setUnit('F');
        }

        const savedWindUnit = await AsyncStorage.getItem(WIND_UNIT_KEY);
        if (savedWindUnit && (savedWindUnit === 'km/h' || savedWindUnit === 'mph' || savedWindUnit === 'm/s' || savedWindUnit === 'Beaufort' || savedWindUnit === 'Knots')) {
          setWindUnit(savedWindUnit as WindSpeedUnit);
        }

        try {
          const savedSunEvents = await AsyncStorage.getItem(SUN_EVENTS_KEY);
          if (savedSunEvents !== null) {
            setShowSunEvents(JSON.parse(savedSunEvents));
          }
        } catch (err) {
          console.log('Failed to parse sun events setting');
        }

        try {
          const savedMoonPhase = await AsyncStorage.getItem(MOON_PHASE_KEY);
          if (savedMoonPhase !== null) {
            setShowMoonPhase(JSON.parse(savedMoonPhase));
          }
        } catch (err) {
          console.log('Failed to parse moon phase setting');
        }

        try {
          const savedShowTides = await AsyncStorage.getItem(SHOW_TIDES_KEY);
          if (savedShowTides !== null) setShowTides(JSON.parse(savedShowTides));
          const savedApiKey = await AsyncStorage.getItem(TIDES_API_KEY);
          if (savedApiKey !== null) setStormglassApiKey(savedApiKey);
          const tideCacheStr = await AsyncStorage.getItem(TIDES_CACHE_KEY);
          if (tideCacheStr) setTideData(JSON.parse(tideCacheStr).data);
        } catch (err) {}

        try {
          const savedAirQuality = await AsyncStorage.getItem(SHOW_AIR_QUALITY_KEY);
          if (savedAirQuality !== null) setShowAirQuality(JSON.parse(savedAirQuality));
        } catch {}

        try {
          const savedCitiesStr = await AsyncStorage.getItem(SAVED_CITIES_KEY);
          if (savedCitiesStr) {
            const parsed = JSON.parse(savedCitiesStr);
            if (Array.isArray(parsed)) setSavedCities(parsed);
          }
        } catch {}

        const cachedStr = await AsyncStorage.getItem(CACHE_KEY);
        if (cachedStr) {
          const cached = JSON.parse(cachedStr);
          if (!cached.unit || cached.unit === loadedUnit) {
            setWeatherData(cached.data);
            setCityName(cached.city);
            setLocationState({ lat: cached.lat, lon: cached.lon, city: cached.city, isAutoLocation: false });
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
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          let location = await getAccurateLocation();
          lat = location.coords.latitude;
          lon = location.coords.longitude;
          
          if (Platform.OS === 'web') {
            const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
            const data = await res.json();
            city = data.city || data.locality || 'Local Weather';
          } else {
            let reverseGeocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
            if (reverseGeocode.length > 0) {
              city = reverseGeocode[0].city || reverseGeocode[0].region || 'Local Weather';
            }
          }
        } else {
          throw new Error('Permission denied');
        }
      } catch (error) {
        console.log('Location permission denied or error:', error);
        try {
          const ipRes = await fetch('https://ipapi.co/json/');
          const ipData = await ipRes.json();
          lat = ipData.latitude;
          lon = ipData.longitude;
          city = ipData.city || 'Network Location';
        } catch (ipError) {
          console.log('IP Location failed', ipError);
          lat = 51.5074; 
          lon = -0.1278;
          city = 'London (Fallback)';
        }
      }
      
      setLocationState(prev => prev ? prev : { lat: lat!, lon: lon!, city, isAutoLocation: true });
      await fetchWeather(lat!, lon!, city, loadedUnit);

    };

    initData();
  }, []);

  useEffect(() => {
    if (!locationState || selectedDate) return;
    
    const intervalId = setInterval(() => {
      fetchWeather(locationState.lat, locationState.lon, locationState.city);
    }, 900000);
    
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        if (useWeatherStore.getState().selectedDate) return;
        if (locationState.isAutoLocation) {
          try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status === 'granted') {
              let location = await getAccurateLocation();
              const lat = location.coords.latitude;
              const lon = location.coords.longitude;
              fetchWeather(lat, lon, locationState.city);
            } else {
              fetchWeather(locationState.lat, locationState.lon, locationState.city);
            }
          } catch {
            fetchWeather(locationState.lat, locationState.lon, locationState.city);
          }
        } else {
          fetchWeather(locationState.lat, locationState.lon, locationState.city);
        }
      }
    };
    
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      clearInterval(intervalId);
      subscription.remove();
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
    }
  };
}
