import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';
import { Moon, Umbrella } from 'lucide-react-native';
import { getWeatherInfo, generateHourlyItems, getMoonPhaseInfo, getLunarPhase, parseLocalDate } from '../utils/weather';
import { HourlyScrollList } from './HourlyForecast';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

export const DailyForecast = React.memo(function DailyForecast() {
  const isDark = useColorScheme() === 'dark';
  const weatherData = useWeatherStore(state => state.weatherData);
  const showSunEvents = useWeatherStore(state => state.showSunEvents);
  const showMoonPhase = useWeatherStore(state => state.showMoonPhase);
  const tideData = useWeatherStore(state => state.tideData);
  const language = useWeatherStore(state => state.language);
  const [expandedDayIndex, setExpandedDayIndex] = useState<number | null>(null);

  if (!weatherData) return null;

  const daily = weatherData.daily;
  const hourly = weatherData.hourly;
  const locale = language || i18n.locale;

  const textColor = isDark ? '#f8fafc' : '#ffffff';
  const subTextColor = isDark ? '#cbd5e1' : '#e0f2fe';
  const cardBg = isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.2)';

  const allMaxes = daily.temperature_2m_max.slice(1);
  const allMins = daily.temperature_2m_min.slice(1);
  const globalMin = allMins.length ? Math.min(...allMins) : 0;
  const globalMax = allMaxes.length ? Math.max(...allMaxes) : 1;
  const globalSpan = Math.max(1, globalMax - globalMin);

  const forecast = daily.time.slice(1).map((time: string, i: number) => {
    const index = i + 1; // Real index in the daily arrays
    const date = parseLocalDate(time);
    const dayStr = date.toLocaleDateString(locale, { weekday: 'short' });
    const dateStr = date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    const info = getWeatherInfo(daily.weathercode[index]);
    const maxTemp = Math.round(daily.temperature_2m_max[index]);
    const minTemp = Math.round(daily.temperature_2m_min[index]);
    const precipProb = daily.precipitation_probability_max?.[index] ?? 0;
    const phase = getLunarPhase(date);
    const moonPhaseStr = getMoonPhaseInfo(phase);
    const leftPct = ((daily.temperature_2m_min[index] - globalMin) / globalSpan) * 100;
    const widthPct = Math.max(10, ((daily.temperature_2m_max[index] - daily.temperature_2m_min[index]) / globalSpan) * 100);

    return { index, day: dayStr, date: dateStr, minTemp, maxTemp, precipProb, leftPct, widthPct, icon: info.icon, moonPhaseStr };
  });

  return (
    <View style={styles.forecastContainer}>
      <Text style={[styles.forecastTitle, { color: textColor }]}>{i18n.t('dailyForecast')}</Text>
      
      {forecast.map((item: any, i: number) => {
        const Icon = item.icon;
        const isExpanded = expandedDayIndex === item.index;
        
        return (
          <View key={i} style={[styles.forecastRowWrapper, { backgroundColor: cardBg }]}>
            <TouchableOpacity 
              onPress={() => setExpandedDayIndex(isExpanded ? null : item.index)}
              style={styles.forecastRow}
              activeOpacity={0.7}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                <Text style={[styles.forecastDay, { color: textColor, width: 45 }]}>{item.day}</Text>
                <Text style={{ color: subTextColor, fontSize: 12, marginLeft: 8 }}>{item.date}</Text>
              </View>
              
              <View style={{ width: 54, alignItems: 'center' }}>
                <Icon size={24} color={textColor} />
                {item.precipProb >= 20 && (
                  <View style={styles.precipBadge}>
                    <Umbrella size={10} color="#7dd3fc" />
                    <Text style={styles.precipBadgeText}>{Math.round(item.precipProb)}%</Text>
                  </View>
                )}
              </View>
              
              <View style={{ flex: 1.4, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 6 }}>
                {showMoonPhase && item.moonPhaseStr ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', flexShrink: 1, opacity: 0.7, maxWidth: 80 }}>
                    <Moon size={11} color={subTextColor} style={{ marginRight: 3 }} />
                    <Text style={{ color: subTextColor, fontSize: 10 }} numberOfLines={1}>{item.moonPhaseStr}</Text>
                  </View>
                ) : null}
                <Text style={[styles.forecastMinTemp, { color: subTextColor }]}>{item.minTemp}°</Text>
                <View style={styles.rangeTrack}>
                  <View
                    style={[
                      styles.rangeFill,
                      {
                        left: `${Math.min(90, Math.max(0, item.leftPct))}%`,
                        width: `${Math.min(100 - Math.max(0, item.leftPct), item.widthPct)}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.forecastTemp, { color: textColor }]}>{item.maxTemp}°</Text>
              </View>
            </TouchableOpacity>
            
            {isExpanded && (
              <View style={styles.expandedHourlyContainer}>
                <HourlyScrollList items={generateHourlyItems(hourly, daily, item.index * 24, 24, false, showSunEvents, tideData)} />
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  forecastContainer: { width: '100%' },
  forecastTitle: { fontSize: 20, fontWeight: '600', marginBottom: 15 },
  forecastRowWrapper: {
    marginBottom: 10, 
    borderRadius: 16,
    overflow: 'hidden'
  },
  forecastRow: {
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center',
    padding: 16,
  },
  expandedHourlyContainer: {
    paddingTop: 12,
    paddingBottom: 16,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)'
  },
  forecastDay: { fontSize: 18, fontWeight: '500' },
  forecastMinTemp: { fontSize: 14, fontWeight: '500', minWidth: 28, textAlign: 'right' },
  forecastTemp: { fontSize: 15, fontWeight: '600', minWidth: 28, textAlign: 'right' },
  rangeTrack: {
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.2)',
    overflow: 'hidden',
    position: 'relative',
  },
  rangeFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: 3,
    backgroundColor: '#fbbf24',
  },
  precipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 2,
  },
  precipBadgeText: {
    color: '#7dd3fc',
    fontSize: 10,
    fontWeight: '600',
  },
});
