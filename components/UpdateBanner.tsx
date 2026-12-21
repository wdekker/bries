import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { RefreshCcw } from 'lucide-react-native';
import { useServiceWorkerUpdate } from '../hooks/useServiceWorkerUpdate';
import { useWeatherStore } from '../store/weatherStore';
import { i18n } from '../utils/i18n';

export function UpdateBanner() {
  const { updateAvailable, applyUpdate } = useServiceWorkerUpdate();
  const language = useWeatherStore(state => state.language);

  if (!updateAvailable) return null;

  const locale = language || i18n.locale;

  return (
    <View testID="update-banner" style={styles.container}>
      <Text style={styles.text}>{i18n.t('updateAvailable', { locale })}</Text>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={i18n.t('reload', { locale })}
        onPress={applyUpdate}
        style={styles.button}
      >
        <RefreshCcw size={14} color="#0f172a" style={{ marginRight: 6 }} />
        <Text style={styles.buttonText}>{i18n.t('reload', { locale })}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0284c7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 12,
    width: '100%',
    zIndex: 100,
  },
  text: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#f8fafc',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  buttonText: {
    color: '#0f172a',
    fontSize: 12,
    fontWeight: '700',
  },
});
