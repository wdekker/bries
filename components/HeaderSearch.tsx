import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, ScrollView, StyleSheet, Platform, Animated, Easing } from 'react-native';
import { Search, MapPin, X, Settings as SettingsIcon, RefreshCcw, Calendar, Star } from 'lucide-react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { i18n } from '../utils/i18n';
import { SavedCity } from '../types/weather';

interface HeaderSearchProps {
  isDark: boolean;
  isSearchExpanded: boolean;
  setIsSearchExpanded: (val: boolean) => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  searchResults: any[];
  setSearchResults: (val: any[]) => void;
  handleSelectCity: (city: any) => void;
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
  isDark,
  isSearchExpanded, setIsSearchExpanded, searchQuery, setSearchQuery, 
  searchResults, setSearchResults, handleSelectCity, handleCurrentLocation, handleRefresh, isRefreshing, setShowSettings,
  selectedDate, setSelectedDate, language,
  cityName, savedCities = [], isCurrentCitySaved = false, onToggleSaveCity, onSelectSavedCity, onRemoveSavedCity
}: HeaderSearchProps) {
  const [showDatePicker, setShowDatePicker] = useState(false);
  const textColor = isDark ? '#f8fafc' : '#ffffff';
  const subTextColor = isDark ? '#cbd5e1' : '#e0f2fe';
  const cardBg = isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.2)';
  const activeCardBg = isDark ? 'rgba(56, 189, 248, 0.3)' : 'rgba(255, 255, 255, 0.4)';

  const spinValue = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (isRefreshing) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinValue.stopAnimation();
      spinValue.setValue(0);
    }
  }, [isRefreshing, spinValue]);

  React.useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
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

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg']
  });

  return (
    <>
      <View style={styles.headerRow}>
        {isSearchExpanded ? (
          <View style={[styles.searchContainer, { backgroundColor: cardBg }]}>
            <Search size={20} color={subTextColor} />
            <TextInput
              style={[styles.searchInput, { color: textColor }, Platform.OS === 'web' && { outlineStyle: 'none' } as any]}
              placeholder={i18n.t('searchCity')}
              placeholderTextColor={subTextColor}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={() => {
                if (searchResults.length > 0) {
                  handleSelectCity(searchResults[0]);
                }
              }}
              returnKeyType="search"
              autoFocus
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={i18n.t('cancel', { locale: language })}
              onPress={() => { setIsSearchExpanded(false); setSearchQuery(''); setSearchResults([]); }}
            >
              <X size={20} color={subTextColor} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.headerActions}>
            {onToggleSaveCity && (
              <TouchableOpacity
                testID="save-city-button"
                accessibilityRole="button"
                accessibilityLabel={i18n.t(isCurrentCitySaved ? 'removeSavedCity' : 'saveCity', { locale: language })}
                onPress={onToggleSaveCity}
                style={[styles.iconBtn, { backgroundColor: isCurrentCitySaved ? activeCardBg : cardBg }]}
              >
                <Star size={22} color={isCurrentCitySaved ? '#fbbf24' : textColor} fill={isCurrentCitySaved ? '#fbbf24' : 'none'} />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              testID="search-button"
              accessibilityRole="button"
              accessibilityLabel={i18n.t('searchCity', { locale: language })}
              onPress={() => setIsSearchExpanded(true)}
              style={[styles.iconBtn, { backgroundColor: cardBg }]}
            >
              <Search size={22} color={textColor} />
            </TouchableOpacity>
            <TouchableOpacity
              testID="location-button"
              accessibilityRole="button"
              accessibilityLabel={i18n.t('currentLocation', { locale: language })}
              onPress={handleCurrentLocation}
              style={[styles.iconBtn, { backgroundColor: cardBg }]}
            >
              <MapPin size={22} color={textColor} />
            </TouchableOpacity>
            <TouchableOpacity
              testID="refresh-button"
              accessibilityRole="button"
              accessibilityLabel={i18n.t('retry', { locale: language })}
              onPress={handleRefresh}
              style={[styles.iconBtn, { backgroundColor: cardBg }]}
              disabled={isRefreshing}
            >
              <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <RefreshCcw size={22} color={textColor} />
              </Animated.View>
            </TouchableOpacity>
            <TouchableOpacity
              testID="calendar-button"
              accessibilityRole="button"
              accessibilityLabel={i18n.t('selectDate', { locale: language })}
              onPress={() => setShowDatePicker(true)}
              style={[styles.iconBtn, { backgroundColor: cardBg }]}
            >
              <Calendar size={22} color={textColor} />
            </TouchableOpacity>
            <TouchableOpacity
              testID="settings-button"
              accessibilityRole="button"
              accessibilityLabel={i18n.t('settings', { locale: language })}
              onPress={() => setShowSettings(true)}
              style={[styles.iconBtn, { backgroundColor: cardBg }]}
            >
              <SettingsIcon size={22} color={textColor} />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {!isSearchExpanded && savedCities.length > 0 && onSelectSavedCity && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.savedCitiesRow}
        >
          {savedCities.map((city) => {
            const isActive = cityName && city.name.toLowerCase() === cityName.toLowerCase();
            return (
              <View
                key={`${city.name}-${city.lat.toFixed(2)}-${city.lon.toFixed(2)}`}
                style={[styles.savedCityChip, { backgroundColor: isActive ? activeCardBg : cardBg }]}
              >
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={city.name}
                  onPress={() => onSelectSavedCity(city)}
                  style={styles.savedCityLabelBtn}
                >
                  <Text style={[styles.savedCityText, { color: textColor, fontWeight: isActive ? '700' : '500' }]}>
                    {city.name}
                  </Text>
                </TouchableOpacity>
                {onRemoveSavedCity && (
                  <TouchableOpacity
                    testID={`remove-saved-city-${city.name}`}
                    accessibilityRole="button"
                    accessibilityLabel={`${i18n.t('removeSavedCity', { locale: language })} ${city.name}`}
                    onPress={() => onRemoveSavedCity(city)}
                    style={styles.savedCityRemoveBtn}
                  >
                    <X size={14} color={subTextColor} />
                  </TouchableOpacity>
                )}
              </View>
            );
          })}
        </ScrollView>
      )}

      {selectedDate && (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 15 }}>
          <View style={{ backgroundColor: activeCardBg, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, flexDirection: 'row', alignItems: 'center' }}>
            <Calendar size={16} color={textColor} style={{ marginRight: 8 }} />
            <Text style={{ color: textColor, fontWeight: '600', marginRight: 10 }}>
              {selectedDate.toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={i18n.t('returnToLive', { locale: language })}
              onPress={() => setSelectedDate(null)}
            >
              <X size={16} color={textColor} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {showDatePicker && Platform.OS !== 'web' && (
        <DateTimePicker
          value={selectedDate || new Date()}
          mode="date"
          display="default"
          maximumDate={new Date()}
          onChange={(event, date) => {
            setShowDatePicker(false);
            if (event.type === 'set' && date) {
              setSelectedDate(date);
            }
          }}
        />
      )}

      {showDatePicker && Platform.OS === 'web' && (
        <View style={{ backgroundColor: activeCardBg, padding: 15, borderRadius: 16, marginBottom: 15, alignItems: 'center' }}>
          <Text style={{ color: textColor, marginBottom: 10, fontWeight: '600' }}>{i18n.t('selectDate')}</Text>
          {React.createElement('input', {
            type: 'date',
            max: new Date().toISOString().split('T')[0],
            defaultValue: selectedDate ? selectedDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
            onChange: (e: any) => {
              if (e.target.value) {
                const d = new Date(e.target.value);
                d.setMinutes(d.getMinutes() + d.getTimezoneOffset());
                setSelectedDate(d);
                setShowDatePicker(false);
              }
            },
            style: { padding: 10, borderRadius: 8, border: 'none', fontSize: 16, width: '100%', maxWidth: 250, outline: 'none' }
          })}
          <TouchableOpacity onPress={() => setShowDatePicker(false)} style={{ marginTop: 15, paddingVertical: 8, paddingHorizontal: 24, backgroundColor: 'rgba(0,0,0,0.1)', borderRadius: 20 }}>
            <Text style={{ color: textColor, fontWeight: '600' }}>{i18n.t('cancel')}</Text>
          </TouchableOpacity>
        </View>
      )}

      {isSearchExpanded && searchResults.length > 0 && (
        <View style={[styles.autocompleteInline, { backgroundColor: activeCardBg }]}>
          {searchResults.map((item, idx) => (
            <TouchableOpacity 
              key={idx} 
              style={[styles.autocompleteItem, idx === searchResults.length - 1 && { borderBottomWidth: 0 }]}
              onPress={() => handleSelectCity(item)}
            >
              <Text style={{ color: textColor, fontSize: 16, fontWeight: '500' }}>{item.name}</Text>
              <Text style={{ color: subTextColor, fontSize: 12, marginTop: 2 }}>
                {item.admin1 ? `${item.admin1}, ` : ''}{item.country}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </>
  );
});

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    width: '100%',
    minHeight: 48,
    marginBottom: 10,
  },
  headerActions: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    height: 48,
    borderRadius: 24,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  autocompleteInline: {
    width: '100%',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
  },
  autocompleteItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  savedCitiesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 10,
  },
  savedCityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 6,
  },
  savedCityLabelBtn: {
    paddingRight: 4,
  },
  savedCityText: {
    fontSize: 13,
  },
  savedCityRemoveBtn: {
    padding: 2,
    marginLeft: 2,
  },
});
