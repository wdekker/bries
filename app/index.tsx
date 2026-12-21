import React, { Suspense } from 'react';
import { StyleSheet, Text, View, ScrollView, useColorScheme, Platform, ActivityIndicator, RefreshControl, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useWeather } from '../hooks/useWeather';
import { i18n } from '../utils/i18n';
import { getWeatherGradient } from '../utils/weather';

import { HeaderSearch } from '../components/HeaderSearch';
import { CurrentWeather } from '../components/CurrentWeather';
import { AirQualityCard } from '../components/AirQualityCard';
import { HourlyForecast } from '../components/HourlyForecast';
import { OfflineBanner } from '../components/OfflineBanner';

const SettingsModal = React.lazy(() => import('../components/SettingsModal').then(m => ({ default: m.SettingsModal })));
const DailyForecast = React.lazy(() => import('../components/DailyForecast').then(m => ({ default: m.DailyForecast })));

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const {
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
    showSettings,
    setShowSettings,
    handleSelectCity,
    handleCurrentLocation,
    onRefresh,
    toggleUnit,
    toggleWindUnit,
    toggleSunEvents,
    toggleMoonPhase,
    toggleShowTides,
    toggleShowAirQuality,
    saveTideApiKey,
    language,
    changeLanguage,
    selectedDate,
    setSelectedDate,
  } = useWeather();

  const gradientColors = getWeatherGradient(
    weatherData?.current_weather?.weathercode,
    weatherData ? weatherData.current_weather.is_day === 1 : true,
    isDark
  );

  const textColor = isDark ? '#f8fafc' : '#ffffff';

  if (loading && !weatherData && !error) {
    return (
      <LinearGradient colors={gradientColors} style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={textColor} />
        <Text style={{ color: textColor, marginTop: 10 }}>{i18n.t('loading')}</Text>
      </LinearGradient>
    );
  }

  if (error && !weatherData) {
    return (
      <LinearGradient colors={gradientColors} style={[styles.container, styles.center]}>
        <Text style={{ color: textColor, fontSize: 18, marginBottom: 20, textAlign: 'center', paddingHorizontal: 20 }}>
          {error}
        </Text>
        <TouchableOpacity 
          style={{ backgroundColor: 'rgba(255,255,255,0.2)', padding: 12, borderRadius: 8, paddingHorizontal: 24 }}
          onPress={() => onRefresh()}
        >
          <Text style={{ color: textColor, fontWeight: '600', fontSize: 16 }}>{i18n.t('retry')}</Text>
        </TouchableOpacity>
      </LinearGradient>
    );
  }

  if (!weatherData) return null;

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      {isOffline && <OfflineBanner lastFetchedTime={lastFetchedTime} />}
      <Suspense fallback={null}>
        <SettingsModal 
          visible={showSettings} 
          onClose={() => setShowSettings(false)} 
          onToggleUnit={toggleUnit} 
          onToggleWindUnit={toggleWindUnit}
          onToggleSunEvents={toggleSunEvents}
          onToggleMoonPhase={toggleMoonPhase}
          onToggleTides={toggleShowTides}
          onToggleAirQuality={toggleShowAirQuality}
          onChangeApiKey={saveTideApiKey}
          onChangeLanguage={changeLanguage}
        />
      </Suspense>

      <ScrollView 
        key={language}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={textColor} colors={[textColor]} />
        }
      >
        <View style={styles.contentWrapper}>
          <HeaderSearch 
            isDark={isDark}
            isSearchExpanded={isSearchExpanded}
            setIsSearchExpanded={setIsSearchExpanded}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            searchResults={searchResults}
            setSearchResults={setSearchResults}
            handleSelectCity={handleSelectCity}
            handleCurrentLocation={handleCurrentLocation}
            handleRefresh={onRefresh}
            isRefreshing={refreshing}
            setShowSettings={setShowSettings}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            language={language}
            cityName={cityName}
            savedCities={savedCities}
            isCurrentCitySaved={isCurrentCitySaved}
            onToggleSaveCity={toggleSaveCurrentCity}
            onSelectSavedCity={handleSelectSavedCity}
            onRemoveSavedCity={removeSavedCity}
          />

          <CurrentWeather />
          <AirQualityCard />
          <HourlyForecast />
          <Suspense
            fallback={
              <View style={styles.skeletonContainer}>
                {[0, 1, 2, 3].map(idx => (
                  <View key={idx} style={[styles.skeletonRow, { backgroundColor: isDark ? 'rgba(30, 41, 59, 0.5)' : 'rgba(255, 255, 255, 0.15)' }]} />
                ))}
              </View>
            }
          >
            <DailyForecast />
          </Suspense>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 720,
  },
  skeletonContainer: {
    width: '100%',
    gap: 10,
  },
  skeletonRow: {
    height: 58,
    borderRadius: 16,
    width: '100%',
  },
});
