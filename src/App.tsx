import { useWeather } from './hooks/useWeather';
import { useColorScheme } from './hooks/useColorScheme';
import { i18n } from './utils/i18n';
import { getWeatherGradient } from './utils/weather';

import { UpdateBanner } from './components/UpdateBanner';
import { OfflineBanner } from './components/OfflineBanner';
import { HeaderSearch } from './components/HeaderSearch';
import { CurrentWeather } from './components/CurrentWeather';
import { AirQualityCard } from './components/AirQualityCard';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { SettingsModal } from './components/SettingsModal';

export function App() {
  const isDark = useColorScheme() === 'dark';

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

  const [gradStart, gradEnd] = getWeatherGradient(
    weatherData?.current_weather?.weathercode,
    weatherData ? weatherData.current_weather.is_day === 1 : true,
    isDark
  );
  const bgStyle = { background: `linear-gradient(180deg, ${gradStart}, ${gradEnd})` };
  const locale = language || i18n.locale;

  if (loading && !weatherData && !error) {
    return (
      <div className="app-shell app-shell--center" style={bgStyle}>
        <div className="spinner" role="status" aria-label={i18n.t('loading', { locale })} />
        <p className="loading-text">{i18n.t('loading', { locale })}</p>
      </div>
    );
  }

  if (error && !weatherData) {
    return (
      <div className="app-shell app-shell--center" style={bgStyle}>
        <p className="error-text">{error}</p>
        <button type="button" className="retry-btn" onClick={onRefresh}>
          {i18n.t('retry', { locale })}
        </button>
      </div>
    );
  }

  if (!weatherData) return null;

  return (
    <div className="app-shell" style={bgStyle}>
      <UpdateBanner />
      {isOffline && <OfflineBanner lastFetchedTime={lastFetchedTime} />}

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

      <main className="app-main" key={locale}>
        <HeaderSearch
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
          language={locale}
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
        <DailyForecast />
      </main>
    </div>
  );
}

export default App;
