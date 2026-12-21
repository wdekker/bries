import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { i18n } from '../utils/i18n';
import { useWeatherStore } from '../store/weatherStore';

interface OfflineBannerProps {
  lastFetchedTime: Date | null;
}

export function OfflineBanner({ lastFetchedTime }: OfflineBannerProps) {
  const language = useWeatherStore(state => state.language);
  const locale = language || i18n.locale;

  let message = i18n.t('offlineBanner', { locale });
  if (lastFetchedTime) {
    const diffHours = Math.round((Date.now() - lastFetchedTime.getTime()) / (1000 * 60 * 60));
    const timeStr = diffHours === 0
      ? i18n.t('recently', { locale })
      : diffHours === 1
        ? i18n.t('hourAgo', { locale })
        : i18n.t('hoursAgo', { count: diffHours, locale });
    message = i18n.t('offlineBannerTimed', { time: timeStr, locale });
  }

  return (
    <View style={styles.container}>
      <WifiOff size={16} color="#fff" style={styles.icon} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ef4444', // red-500
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    width: '100%',
    zIndex: 50,
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
});
