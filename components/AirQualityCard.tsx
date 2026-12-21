import React from 'react';
import { View, Text, StyleSheet, useColorScheme } from 'react-native';
import { Leaf } from 'lucide-react-native';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

function getAqiMeta(aqi: number, locale: string) {
  if (aqi <= 20) return { label: i18n.t('aqiGood', { locale }), color: '#4ade80' };
  if (aqi <= 40) return { label: i18n.t('aqiFair', { locale }), color: '#a3e635' };
  if (aqi <= 60) return { label: i18n.t('aqiModerate', { locale }), color: '#facc15' };
  if (aqi <= 80) return { label: i18n.t('aqiPoor', { locale }), color: '#fb923c' };
  if (aqi <= 100) return { label: i18n.t('aqiVeryPoor', { locale }), color: '#f87171' };
  return { label: i18n.t('aqiExtremelyPoor', { locale }), color: '#c084fc' };
}

export const AirQualityCard = React.memo(function AirQualityCard() {
  const isDark = useColorScheme() === 'dark';
  const showAirQuality = useWeatherStore(state => state.showAirQuality);
  const airQualityData = useWeatherStore(state => state.airQualityData);
  const weatherData = useWeatherStore(state => state.weatherData);
  const language = useWeatherStore(state => state.language);

  if (!showAirQuality || !airQualityData || weatherData?.current_weather?.is_historical) {
    return null;
  }

  const hasAqi = airQualityData.european_aqi !== null;
  const hasPm = airQualityData.pm2_5 !== null || airQualityData.pm10 !== null;
  const locale = language || i18n.locale;

  const pollenEntries = [
    { key: 'pollenGrass', value: airQualityData.pollen.grass },
    { key: 'pollenBirch', value: airQualityData.pollen.birch },
    { key: 'pollenAlder', value: airQualityData.pollen.alder },
    { key: 'pollenMugwort', value: airQualityData.pollen.mugwort },
    { key: 'pollenRagweed', value: airQualityData.pollen.ragweed },
    { key: 'pollenOlive', value: airQualityData.pollen.olive },
  ].filter(p => p.value !== null && p.value > 0) as { key: string; value: number }[];

  if (!hasAqi && !hasPm && pollenEntries.length === 0) return null;

  const textColor = isDark ? '#f8fafc' : '#ffffff';
  const subTextColor = isDark ? '#cbd5e1' : '#e0f2fe';
  const cardBg = isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.2)';
  const aqiMeta = hasAqi ? getAqiMeta(airQualityData.european_aqi!, locale) : null;

  return (
    <View testID="air-quality-card" style={[styles.container, { backgroundColor: cardBg }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Leaf size={18} color={aqiMeta?.color || '#4ade80'} style={{ marginRight: 6 }} />
          <Text style={[styles.title, { color: textColor }]}>{i18n.t('airQuality', { locale })}</Text>
        </View>
        {aqiMeta && (
          <View style={[styles.badge, { backgroundColor: 'rgba(15, 23, 42, 0.35)' }]}>
            <View style={[styles.dot, { backgroundColor: aqiMeta.color }]} />
            <Text style={[styles.badgeText, { color: aqiMeta.color }]}>
              {Math.round(airQualityData.european_aqi!)} • {aqiMeta.label}
            </Text>
          </View>
        )}
      </View>

      {hasPm && (
        <View style={styles.metricsRow}>
          {airQualityData.pm2_5 !== null && (
            <View style={styles.metricItem}>
              <Text style={[styles.metricLabel, { color: subTextColor }]}>PM2.5</Text>
              <Text style={[styles.metricValue, { color: textColor }]}>{airQualityData.pm2_5.toFixed(1)} µg/m³</Text>
            </View>
          )}
          {airQualityData.pm10 !== null && (
            <View style={styles.metricItem}>
              <Text style={[styles.metricLabel, { color: subTextColor }]}>PM10</Text>
              <Text style={[styles.metricValue, { color: textColor }]}>{airQualityData.pm10.toFixed(1)} µg/m³</Text>
            </View>
          )}
        </View>
      )}

      {pollenEntries.length > 0 && (
        <View style={styles.pollenSection}>
          <Text style={[styles.pollenTitle, { color: subTextColor }]}>{i18n.t('pollen', { locale })}</Text>
          <View style={styles.pollenChips}>
            {pollenEntries.map(item => (
              <View key={item.key} style={styles.pollenChip}>
                <Text style={[styles.pollenChipText, { color: textColor }]}>
                  {i18n.t(item.key, { locale })}: {Math.round(item.value)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 24,
    marginTop: 12,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  pollenSection: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.12)',
  },
  pollenTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  pollenChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pollenChip: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  pollenChipText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
