import React, { useState, useEffect } from 'react';
import { Search, MapPin, X, Settings as SettingsIcon, RefreshCcw, Calendar, Star } from 'lucide-react';
import { i18n } from '../utils/i18n';
import type { SavedCity, GeocodingResult } from '../types/weather';

interface HeaderSearchProps {
  isSearchExpanded: boolean;
  setIsSearchExpanded: (val: boolean) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  searchResults: GeocodingResult[];
  setSearchResults: (val: GeocodingResult[]) => void;
  handleSelectCity: (city: GeocodingResult) => void;
  handleCurrentLocation: () => void;
  handleRefresh: () => void;
  isRefreshing: boolean;
  setShowSettings: (val: boolean) => void;
  selectedDate: Date | null;
  setSelectedDate: (date: Date | null) => void;
  language: string;
  cityName?: string;
  savedCities?: SavedCity[];
  isCurrentCitySaved?: boolean;
  onToggleSaveCity?: () => void;
  onSelectSavedCity?: (city: SavedCity) => void;
  onRemoveSavedCity?: (city: SavedCity) => void;
}

export const HeaderSearch = React.memo(function HeaderSearch({
  isSearchExpanded,
  setIsSearchExpanded,
  searchQuery,
  setSearchQuery,
  searchResults,
  setSearchResults,
  handleSelectCity,
  handleCurrentLocation,
  handleRefresh,
  isRefreshing,
  setShowSettings,
  selectedDate,
  setSelectedDate,
  language,
  cityName,
  savedCities = [],
  isCurrentCitySaved = false,
  onToggleSaveCity,
  onSelectSavedCity,
  onRemoveSavedCity,
}: HeaderSearchProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !isInputFocused && !isSearchExpanded) {
        e.preventDefault();
        setIsSearchExpanded(true);
      } else if (e.key === 'Escape') {
        if (isSearchExpanded) {
          setIsSearchExpanded(false);
          setSearchQuery('');
          setSearchResults([]);
        }
        if (showDatePicker) {
          setShowDatePicker(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchExpanded, showDatePicker, setIsSearchExpanded, setSearchQuery, setSearchResults]);

  const locale = language || i18n.locale;
  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <header>
      <div className="header-bar">
        {isSearchExpanded ? (
          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();
              if (searchResults.length > 0) {
                handleSelectCity(searchResults[0]);
              }
            }}
          >
            <Search size={20} aria-hidden="true" />
            <input
              type="search"
              className="search-input"
              placeholder={i18n.t('searchCity', { locale })}
              aria-label={i18n.t('searchCity', { locale })}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
            />
            <button
              type="button"
              aria-label={i18n.t('cancel', { locale })}
              onClick={() => {
                setIsSearchExpanded(false);
                setSearchQuery('');
                setSearchResults([]);
              }}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <div className="header-actions">
            {onToggleSaveCity && (
              <button
                type="button"
                data-testid="save-city-button"
                aria-label={i18n.t(isCurrentCitySaved ? 'removeSavedCity' : 'saveCity', { locale })}
                title={i18n.t(isCurrentCitySaved ? 'removeSavedCity' : 'saveCity', { locale })}
                onClick={onToggleSaveCity}
                className={`icon-btn${isCurrentCitySaved ? ' icon-btn--active' : ''}`}
              >
                <Star
                  size={20}
                  color={isCurrentCitySaved ? '#fbbf24' : 'currentColor'}
                  fill={isCurrentCitySaved ? '#fbbf24' : 'none'}
                  aria-hidden="true"
                />
              </button>
            )}
            <button
              type="button"
              data-testid="search-button"
              aria-label={i18n.t('searchCity', { locale })}
              title={i18n.t('searchCity', { locale })}
              onClick={() => setIsSearchExpanded(true)}
              className="icon-btn"
            >
              <Search size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="location-button"
              aria-label={i18n.t('currentLocation', { locale })}
              title={i18n.t('currentLocation', { locale })}
              onClick={handleCurrentLocation}
              className="icon-btn"
            >
              <MapPin size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="refresh-button"
              aria-label={i18n.t('retry', { locale })}
              title={i18n.t('retry', { locale })}
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="icon-btn"
            >
              <RefreshCcw size={20} className={isRefreshing ? 'spin-icon' : undefined} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="calendar-button"
              aria-label={i18n.t('selectDate', { locale })}
              title={i18n.t('selectDate', { locale })}
              onClick={() => setShowDatePicker((prev) => !prev)}
              className="icon-btn"
            >
              <Calendar size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              data-testid="settings-button"
              aria-label={i18n.t('settings', { locale })}
              title={i18n.t('settings', { locale })}
              onClick={() => setShowSettings(true)}
              className="icon-btn"
            >
              <SettingsIcon size={20} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {!isSearchExpanded && savedCities.length > 0 && onSelectSavedCity && (
        <div className="saved-cities-row" aria-label={i18n.t('savedCities', { locale })}>
          {savedCities.map((city) => {
            const isActive = Boolean(cityName && city.name.toLowerCase() === cityName.toLowerCase());
            return (
              <div
                key={`${city.name}-${city.lat.toFixed(2)}-${city.lon.toFixed(2)}`}
                className={`saved-city-chip${isActive ? ' saved-city-chip--active' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onSelectSavedCity(city)}
                  className="saved-city-label"
                >
                  {city.name}
                </button>
                {onRemoveSavedCity && (
                  <button
                    type="button"
                    data-testid={`remove-saved-city-${city.name}`}
                    aria-label={`${i18n.t('removeSavedCity', { locale })} ${city.name}`}
                    onClick={() => onRemoveSavedCity(city)}
                    className="saved-city-remove"
                  >
                    <X size={14} aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {selectedDate && (
        <div className="date-pill-wrap">
          <div className="date-pill">
            <Calendar size={15} aria-hidden="true" />
            <span>{selectedDate.toLocaleDateString(locale, { dateStyle: 'medium' })}</span>
            <button
              type="button"
              aria-label={i18n.t('returnToLive', { locale })}
              onClick={() => setSelectedDate(null)}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {showDatePicker && (
        <div className="date-picker-card">
          <label htmlFor="bries-date-input" className="date-picker-title">
            {i18n.t('selectDate', { locale })}
          </label>
          <input
            id="bries-date-input"
            type="date"
            max={todayIso}
            defaultValue={selectedDate ? selectedDate.toISOString().split('T')[0] : todayIso}
            className="date-picker-input"
            onChange={(e) => {
              if (e.target.value) {
                const d = new Date(e.target.value);
                d.setMinutes(d.getMinutes() + d.getTimezoneOffset());
                setSelectedDate(d);
                setShowDatePicker(false);
              }
            }}
          />
          <button
            type="button"
            className="date-picker-cancel"
            onClick={() => setShowDatePicker(false)}
          >
            {i18n.t('cancel', { locale })}
          </button>
        </div>
      )}

      {isSearchExpanded && searchResults.length > 0 && (
        <ul className="autocomplete-list">
          {searchResults.map((item, idx) => (
            <li key={item.id ?? `${item.name}-${idx}`}>
              <button
                type="button"
                className="autocomplete-item"
                onClick={() => handleSelectCity(item)}
              >
                <span className="autocomplete-name">{item.name}</span>
                <span className="autocomplete-sub">
                  {item.admin1 ? `${item.admin1}, ` : ''}
                  {item.country}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
});
