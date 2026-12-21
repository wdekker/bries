import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { Wind, Moon, Waves, Thermometer, Droplets, Sun } from 'lucide-react-native';
import { getWeatherInfo, formatWindSpeed, formatWindDirection, getMoonPhaseInfo, getLunarPhase } from '../utils/weather';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

export const CurrentWeather = React.memo(function CurrentWeather() {
  const isDark = useColorScheme() === 'dark';
  const weatherData = useWeatherStore(state => state.weatherData);
  const cityName = useWeatherStore(state => state.cityName);
  const lastFetchedTime = useWeatherStore(state => state.lastFetchedTime);
  const showMoonPhase = useWeatherStore(state => state.showMoonPhase);
  const showTides = useWeatherStore(state => state.showTides);
  const tideData = useWeatherStore(state => state.tideData);
  const windUnit = useWeatherStore(state => state.windUnit);
  const selectedDate = useWeatherStore(state => state.selectedDate);
  const language = useWeatherStore(state => state.language);

  if (!weatherData) return null;

  const isDay = weatherData.current_weather.is_day === 1;
  const currentInfo = getWeatherInfo(weatherData.current_weather.weathercode, isDay);
  const CurrentIcon = currentInfo.icon;
  
  const textColor = isDark ? '#f8fafc' : '#ffffff';
  const subTextColor = isDark ? '#cbd5e1' : '#e0f2fe';
  const cardBg = isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.2)';

  const displayDate = selectedDate || new Date();
  const locale = language || i18n.locale;

  // Locate current hour index in hourly arrays for feels-like, humidity, UV, wind direction
  const currentPrefix = weatherData.current_weather.time?.substring(0, 13) + ':00';
  let currentHourIdx = weatherData.hourly?.time?.findIndex(t => t === currentPrefix) ?? -1;
  if (currentHourIdx === -1) currentHourIdx = 0;

  const feelsLikeVal = weatherData.hourly?.apparent_temperature?.[currentHourIdx];
  const humidityVal = weatherData.hourly?.relativehumidity_2m?.[currentHourIdx];
  const uvVal = weatherData.hourly?.uv_index?.[currentHourIdx];
  const windDirDeg = weatherData.current_weather.winddirection ?? weatherData.hourly?.winddirection_10m?.[currentHourIdx];
  const windDirStr = formatWindDirection(windDirDeg);

  let localTimeStr = null;
  if (weatherData.timezone) {
    try {
      const deviceTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (weatherData.timezone !== deviceTz) {
        localTimeStr = new Date().toLocaleTimeString(locale, { 
          timeZone: weatherData.timezone, 
          hour: '2-digit', 
          minute: '2-digit' 
        });
      }
    } catch {}
  }

  const phase = getLunarPhase(displayDate);
  const moonPhaseStr = getMoonPhaseInfo(phase);

  // Find today's tides
  let todaysTides: any[] = [];
  if (showTides && tideData && tideData.extremes) {
    const today = new Date();
    today.setHours(0,0,0,0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    todaysTides = tideData.extremes.filter(e => {
      const t = new Date(e.time).getTime();
      return t >= today.getTime() && t < tomorrow.getTime();
    });
  }
  const weekday = displayDate.toLocaleDateString(locale, { weekday: 'long' });
  const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  
  return (
    <View style={styles.currentWeather}>
      <Text style={[styles.cityText, { color: textColor }]}>{cityName}</Text>
      <Text style={[styles.dateText, { color: subTextColor, marginBottom: localTimeStr ? 4 : 20 }]}>
        {capitalizedWeekday}, {displayDate.toLocaleDateString(i18n.locale, { day: 'numeric', month: 'long' })}
        {lastFetchedTime ? ` • ${i18n.t('updated')} ${lastFetchedTime.toLocaleTimeString(i18n.locale, { hour: '2-digit', minute: '2-digit' })}` : ''}
      </Text>
      {showMoonPhase && moonPhaseStr && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: localTimeStr ? 4 : 20 }}>
          <Moon size={14} color={subTextColor} style={{ marginRight: 6 }} />
          <Text style={{ color: subTextColor, fontSize: 14, fontWeight: '500' }}>{moonPhaseStr}</Text>
        </View>
      )}
      {localTimeStr && !weatherData.current_weather.is_historical && (
        <Text style={{ color: subTextColor, fontSize: 14, fontWeight: '500', marginBottom: 20 }}>
          {i18n.t('localTime')}: {localTimeStr} ({weatherData.timezone_abbreviation || weatherData.timezone})
        </Text>
      )}
      
      {weatherData.current_weather.is_historical && (
        <Text style={{ color: '#fbbf24', fontSize: 14, fontWeight: '600', marginBottom: 20 }}>
          {i18n.t('historicalTimeNote')}
        </Text>
      )}
      
      <View style={styles.tempContainer}>
        <CurrentIcon size={80} color={textColor} strokeWidth={1.5} />
        <Text style={[styles.temperatureText, { color: textColor }]}>
          {Math.round(weatherData.current_weather.temperature)}°
        </Text>
      </View>
      <Text style={[styles.conditionText, { color: textColor }]}>{currentInfo.label}</Text>
      
      <View style={[styles.statsRow, { backgroundColor: cardBg }]}>
        <View style={styles.stat}>
          <Wind size={20} color={subTextColor} />
          <Text style={[styles.statValue, { color: textColor }]}>
            {formatWindSpeed(weatherData.current_weather.windspeed, windUnit)}{windDirStr ? ` ${windDirStr}` : ''}
          </Text>
          <Text style={[styles.statLabel, { color: subTextColor }]}>{i18n.t('wind', { locale })}</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: textColor, fontSize: 18 }]}>
            {Math.round(weatherData.daily.temperature_2m_max[0])}°
          </Text>
          <Text style={[styles.statLabel, { color: subTextColor }]}>{i18n.t('high', { locale })}</Text>
        </View>
         <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={[styles.statValue, { color: textColor, fontSize: 18 }]}>
            {Math.round(weatherData.daily.temperature_2m_min[0])}°
          </Text>
          <Text style={[styles.statLabel, { color: subTextColor }]}>{i18n.t('low', { locale })}</Text>
        </View>
      </View>

      {(feelsLikeVal !== undefined || humidityVal !== undefined || uvVal !== undefined) && (
        <View style={[styles.secondaryStatsRow, { backgroundColor: cardBg }]}>
          <View style={styles.stat}>
            <Thermometer size={18} color={subTextColor} />
            <Text style={[styles.statValue, { color: textColor }]}>
              {feelsLikeVal !== undefined ? `${Math.round(feelsLikeVal)}°` : '—'}
            </Text>
            <Text style={[styles.statLabel, { color: subTextColor }]}>{i18n.t('feelsLike', { locale })}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Droplets size={18} color={subTextColor} />
            <Text style={[styles.statValue, { color: textColor }]}>
              {humidityVal !== undefined ? `${Math.round(humidityVal)}%` : '—'}
            </Text>
            <Text style={[styles.statLabel, { color: subTextColor }]}>{i18n.t('humidity', { locale })}</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Sun size={18} color={uvVal !== undefined && uvVal > 5 ? '#fbbf24' : subTextColor} />
            <Text style={[styles.statValue, { color: uvVal !== undefined && uvVal > 5 ? '#fbbf24' : textColor }]}>
              {uvVal !== undefined ? `${Math.round(uvVal)}` : '—'}
            </Text>
            <Text style={[styles.statLabel, { color: subTextColor }]}>{i18n.t('uvIndex', { locale })}</Text>
          </View>
        </View>
      )}

      {showTides && tideData && todaysTides.length > 0 && (
        <View style={[styles.tideContainer, { backgroundColor: cardBg }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <Waves size={18} color={isDark ? '#93c5fd' : '#3b82f6'} style={{ marginRight: 6 }} />
            <Text style={{ color: textColor, fontSize: 16, fontWeight: '600' }}>{i18n.t('todaysTides')}</Text>
          </View>
          
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
            {todaysTides.slice(0, 4).map((tide, idx) => (
              <View key={`tide-${idx}`} style={{ width: '48%', marginBottom: 8, flexDirection: 'row', alignItems: 'center' }}>
                <Text style={{ color: subTextColor, fontSize: 14, width: 45 }}>
                  {new Date(tide.time).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
                </Text>
                <Text style={{ color: textColor, fontSize: 14, fontWeight: '500', marginLeft: 8 }}>
                  {tide.type === 'high' ? i18n.t('highTide') : i18n.t('lowTide')}
                </Text>
                <Text style={{ color: subTextColor, fontSize: 12, marginLeft: 'auto' }}>
                  {tide.height.toFixed(2)}m
                </Text>
              </View>
            ))}
          </View>
          
          <Text style={{ color: subTextColor, fontSize: 11, marginTop: 8, textAlign: 'center', opacity: 0.7 }}>
            {i18n.t('station')}: {tideData.meta.station.name} ({tideData.meta.station.distance}km) • {i18n.t('retrieved')}: {new Date(tideData.retrievedAt).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  currentWeather: { alignItems: 'center', marginTop: 10, marginBottom: 20 },
  cityText: { fontSize: 36, fontWeight: '300', letterSpacing: 1, textAlign: 'center' },
  dateText: { fontSize: 16, marginTop: 4, marginBottom: 20, fontWeight: '500' },
  tempContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  temperatureText: { fontSize: 84, fontWeight: '200', marginLeft: 10 },
  conditionText: { fontSize: 24, fontWeight: '400', marginTop: 10, letterSpacing: 0.5 },
  statsRow: {
    flexDirection: 'row', marginTop: 30, borderRadius: 20, padding: 20,
    width: '100%', justifyContent: 'space-around',
  },
  secondaryStatsRow: {
    flexDirection: 'row', marginTop: 12, borderRadius: 20, paddingVertical: 14, paddingHorizontal: 16,
    width: '100%', justifyContent: 'space-around',
  },
  stat: { alignItems: 'center', minWidth: 60 },
  statValue: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  statLabel: { fontSize: 14, marginTop: 4 },
  statDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  tideContainer: {
    width: '100%',
    marginTop: 15,
    borderRadius: 20,
    padding: 16,
  }
});
